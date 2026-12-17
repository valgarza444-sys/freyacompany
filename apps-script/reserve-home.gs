/**
 * Freya & Company — 2027 HOME promotion reservations
 * Lives in its own Google Apps Script project (script.google.com), separate from the
 * Outreach and Connections workbook. It only sends emails; it does not read or change any sheet.
 *
 * Called only by the website's reservation function (it must present the shared secret).
 * For each reservation it:
 *   1. checks everything again — prices, the 3-HOME limit, one stack per HOME, the deadline
 *   2. ignores a repeat of the same submission (double tap or retry) and returns the original reference
 *   3. emails Valerie (with the details to enter in Freya HQ) and emails the customer their
 *      reservation summary, booking reference, Zelle instructions and payment deadline
 *   4. ONLY IF CFG.addRows is true (a planned future step; it requires moving this script into the
 *      Outreach and Connections workbook first): adds one Client Inquiries row per
 *      HOME installation with the next FC-#### Event ID, status Retainer Pending. It never writes a
 *      column whose header holds a formula, never touches Payments, and leaves dates blank.
 *
 * Script property required (Project Settings › Script properties): SHARED_SECRET
 */

const CFG = {
  addRows: false,                                   // future improvement: set to true to add rows automatically
  tab: 'Client Inquiries',
  notify: 'freyaco.htx@gmail.com',
  // Zelle name, phone and QR code come from the website (src/data/promo-home.mjs) with each
  // reservation, so the page and the email can never show different payment details.
  price: { home: 150, stack: 50 },
  maxHomes: 3,
  deadline: new Date('2027-01-01T05:59:59Z'),       // Dec 31, 2026 11:59:59 PM Central
  paymentHours: 48,
  expiration: 'December 31, 2027',
  tz: 'America/Chicago'
};

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'bad_request' }); }
  const secret = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
  if (!secret || body.secret !== secret) return out_({ ok: false, error: 'forbidden' });

  const r = check_(body.reservation || {});
  if (r.error) { notifyProblem_(r.error, body.reservation); return out_({ ok: false, error: r.error }); }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const cache = CacheService.getScriptCache();
    const seen = cache.get('tok:' + r.token);
    if (seen) return out_(Object.assign({ ok: true, repeat: true }, JSON.parse(seen)));

    let ids = [];
    if (CFG.addRows && !r.test) ids = addRows_(r);   // test reservations never touch the sheet
    let emailed = false;
    try { emailCustomer_(r); emailed = true; } catch (x) { console.error(x); notifyProblem_('Customer email failed: ' + x, r); }
    try { emailValerie_(r, ids, emailed); } catch (x) { console.error(x); }

    const result = { ref: r.ref, total: r.total, due: r.due.toISOString(), emailed: emailed };
    cache.put('tok:' + r.token, JSON.stringify(result), 21600);   // 6 hours
    return out_(Object.assign({ ok: true }, result));
  } finally { lock.releaseLock(); }
}

/* ---------- second, independent check of everything the website function decided ---------- */
function check_(d) {
  const s = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 120);
  const r = {
    ref: s(d.ref).toUpperCase(), token: s(d.token, 64), name: s(d.name), brokerage: s(d.brokerage),
    email: s(d.email).toLowerCase(), phone: s(d.phone, 40), homes: Number(d.homes), stacks: Number(d.stacks),
    at: new Date(d.submittedAt), test: d.test === true,
    zelle: { name: s((d.zelle || {}).name), contact: s((d.zelle || {}).contact), qrUrl: s((d.zelle || {}).qrUrl, 300) },
    site: s(d.siteUrl, 200) || 'https://freyacompany.xyz'
  };
  if (!r.zelle.name || !r.zelle.contact || !/^https:\/\//.test(r.zelle.qrUrl)) return { error: 'Missing Zelle payment details' };
  if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(r.site)) return { error: 'Bad site address' };
  r.pageUrl = r.site + '/reserve-home/';
  if (!/^HOME-[A-Z0-9]{6}$/.test(r.ref) || !r.token) return { error: 'Missing booking reference' };
  if (!r.name || !r.brokerage) return { error: 'Missing name or brokerage' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) return { error: 'Invalid email' };
  if (!(Number.isInteger(r.homes) && r.homes >= 1 && r.homes <= CFG.maxHomes)) return { error: 'Invalid HOME quantity' };
  if (!(Number.isInteger(r.stacks) && r.stacks >= 0 && r.stacks <= r.homes)) return { error: 'More stacks than Signature HOME Displays' };
  if (isNaN(r.at) || r.at > CFG.deadline || r.at > new Date(Date.now() + 5 * 60e3)) return { error: 'Outside the promotion window' };
  r.total = r.homes * CFG.price.home + r.stacks * CFG.price.stack;
  if (Number(d.total) !== r.total) return { error: 'Total did not match the promotional prices' };
  r.due = new Date(Math.min(r.at.getTime() + CFG.paymentHours * 3600e3, CFG.deadline.getTime()));
  return r;
}

/* ---------- emails ---------- */
const money_ = n => '$' + Number(n).toLocaleString('en-US');
const esc_ = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const when_ = d => Utilities.formatDate(d, CFG.tz, "EEEE, MMMM d 'at' h:mm a") + ' Central Time';
const lines_ = r => [['Signature HOME Display × ' + r.homes, r.homes * CFG.price.home]]
  .concat(r.stacks ? [['Personalized balloon stack (optional upgrade) × ' + r.stacks, r.stacks * CFG.price.stack]] : []);

function emailCustomer_(r) {
  const first = esc_(r.name.split(/\s+/)[0]);
  const rows = lines_(r).map(l => '<tr><td style="padding:6px 0">' + l[0] + '</td><td align="right">' + money_(l[1]) + '</td></tr>').join('') +
    '<tr><td style="padding:10px 0;border-top:2px solid #1c1a17"><b>Total due</b> (includes applicable sales tax)</td><td align="right" style="border-top:2px solid #1c1a17"><b>' + money_(r.total) + '</b></td></tr>';
  const p = 'font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5';
  const html =
    '<div style="background:#f7f1e8;padding:24px 12px;font-family:Georgia,serif;color:#1c1a17">' +
    '<div style="max-width:560px;margin:0 auto;background:#fff9f0;border:1px solid #e3d5bb;padding:28px">' +
    '<p style="font-size:13px;letter-spacing:.18em;margin:0 0 18px;color:#b89a5e">FREYA &amp; COMPANY</p>' +
    (r.test ? '<p style="font-family:Arial,sans-serif;font-size:14px;background:#1c1a17;color:#fff9f0;padding:10px 14px;margin:0 0 16px">TEST RESERVATION from a preview link. Nothing is booked and no payment is expected.</p>' : '') +
    '<h1 style="font-weight:600;font-size:28px;margin:0 0 10px">Your HOME reservation request</h1>' +
    '<p style="' + p + '">Thank you, ' + first + '. I\'ve received your reservation request for the 2027 Signature HOME Display promotion.</p>' +
    '<p style="' + p + ';background:#f3e6cf;padding:12px 14px;margin:18px 0"><b>Payment has not been verified yet.</b> ' +
    'Your reservation is confirmed once I receive and verify your Zelle payment. Please pay by <b>' + when_(r.due) + '</b>.</p>' +
    '<p style="' + p + ';margin:0;color:#6a635a;font-size:13px">Booking reference</p>' +
    '<p style="font-size:26px;font-weight:600;letter-spacing:.06em;margin:0 0 14px">' + esc_(r.ref) + '</p>' +
    '<table width="100%" style="' + p + ';border-collapse:collapse">' + rows + '</table>' +
    '<h2 style="font-weight:600;font-size:22px;margin:24px 0 6px">How to pay by Zelle</h2>' +
    '<img src="' + r.zelle.qrUrl + '" alt="Freya & Company Zelle QR code" width="200" height="200" style="display:block;width:200px;height:200px;max-width:200px;margin:8px 0;border:0;outline:none;image-rendering:pixelated;-ms-interpolation-mode:nearest-neighbor">' +
    '<ol style="' + p + ';padding-left:20px">' +
    '<li>Open Zelle in your mobile banking app and scan this QR code, or enter the recipient\'s phone number manually: <b>' + esc_(r.zelle.name) + '</b> (' + esc_(r.zelle.contact) + ').</li>' +
    '<li>Send exactly <b>' + money_(r.total) + '</b>.</li>' +
    '<li>Put <b>' + esc_(r.ref) + '</b> in the Zelle memo.</li>' +
    '<li>Full payment is due within 48 hours of submitting your reservation request, or by December 31, 2026, at 11:59 PM Central Time, whichever comes first. For this reservation, that\'s <b>' + when_(r.due) + '</b>. Unpaid reservations are released after that.</li></ol>' +
    '<p style="' + p + '">Once I\'ve verified your payment, I\'ll email you to confirm your reservation. No dates, addresses or colors are needed until you schedule.</p>' +
    '<p style="' + p + '">Once your payment is confirmed, you may schedule your Signature HOME Display for any available date through ' + CFG.expiration + '. Please request each installation at least 7 days in advance. <b>The promotional rate expires ' + CFG.expiration + '.</b> Any unused prepaid amount remains available as a credit toward future services at then-current pricing.</p>' +
    '<p style="' + p + ';font-size:13px;color:#6a635a">Promotional terms: <a href="' + r.pageUrl + '#terms" style="color:#b89a5e">' + r.pageUrl + '#terms</a><br>Questions? Just reply to this email.</p>' +
    '</div></div>';
  const text = 'Your HOME reservation request ' + r.ref + '\n\nThank you, ' + r.name.split(/\s+/)[0] + '. I\'ve received your reservation request for the 2027 Signature HOME Display promotion.\n\nPAYMENT HAS NOT BEEN VERIFIED YET. Your reservation is confirmed once I receive and verify your Zelle payment. Please pay by ' + when_(r.due) + '.\n\n' +
    lines_(r).map(l => l[0] + ': ' + money_(l[1])).join('\n') + '\nTotal due (includes applicable sales tax): ' + money_(r.total) +
    '\n\nOpen Zelle in your mobile banking app and scan the QR code, or enter the recipient\'s phone number manually: ' + r.zelle.name + ' (' + r.zelle.contact + '). Memo: ' + r.ref + '. Full payment is due within 48 hours of submitting your reservation request, or by December 31, 2026, at 11:59 PM Central Time, whichever comes first. For this reservation, that\'s ' + when_(r.due) + '. Unpaid reservations are released after that.' +
    '\n\nOnce I\'ve verified your payment, I\'ll email you to confirm your reservation. No dates, addresses or colors are needed until you schedule.' +
    '\n\nOnce your payment is confirmed, you may schedule your Signature HOME Display for any available date through ' + CFG.expiration + '. Please request each installation at least 7 days in advance. The promotional rate expires ' + CFG.expiration + '. Any unused prepaid amount remains available as a credit toward future services at then-current pricing.\nTerms: ' + r.pageUrl + '#terms';
  MailApp.sendEmail({ to: r.email, replyTo: CFG.notify, name: 'Freya & Company', subject: (r.test ? '[TEST] ' : '') + 'Your HOME reservation request ' + r.ref + ' — payment not yet verified', htmlBody: html, body: text });
}

function emailValerie_(r, ids, emailed) {
  const per = [];
  for (let i = 0; i < r.homes; i++) {
    const st = i < r.stacks;
    per.push('  ' + (i + 1) + '. ' + (st ? 'HOME + Stack' : 'HOME') + ' — 2027 HOME promotion (prepaid) · Booking $' + (st ? 200 : 150) +
      (ids[i] ? ' · ' + ids[i] : ''));
  }
  const dueDate = Utilities.formatDate(r.due, CFG.tz, 'yyyy-MM-dd');
  MailApp.sendEmail({
    to: CFG.notify,
    subject: (r.test ? '[TEST — do not add to Freya HQ] ' : '') + 'New HOME reservation ' + r.ref + ' — ' + money_(r.total) + ' (payment pending)',
    body: [
      r.test ? 'TEST RESERVATION from a preview link (' + r.site + '). Do NOT add this to Freya HQ.\n' : '',
      'Booking reference: ' + r.ref,
      r.name + ' (' + r.brokerage + ')',
      r.email + ' | ' + r.phone,
      '',
      r.homes + ' Signature HOME Display' + (r.homes > 1 ? 's' : '') + (r.stacks ? ', ' + r.stacks + ' personalized stack' + (r.stacks > 1 ? 's' : '') : '') + ' · Total ' + money_(r.total),
      'Zelle due by ' + when_(r.due),
      emailed ? 'The customer was emailed their summary and Zelle instructions.' : 'The customer email did NOT send. Please send them the Zelle instructions.',
      '',
      r.test ? 'Test only: nothing to add in Freya HQ.' : ids.length ? 'Added to Client Inquiries as Retainer Pending: ' + ids.join(', ') :
        'To add in Freya HQ (+ New inquiry), one per Signature HOME Display:\n' + per.join('\n') +
        '\n  Client: ' + r.name + ' (' + r.brokerage + ') · Contact: ' + r.email + ' | ' + r.phone + ' · Channel: Website — Reserve HOME' +
        '\n  Status: Retainer Pending · Payment due + Next follow-up: ' + dueDate +
        '\n  Notes: start with "Booking ref ' + r.ref + ' · Installation 1 of ' + r.homes + '" (2 of, 3 of…)',
      '',
      r.test ? '' : 'When the Zelle arrives, open any of them in Freya HQ and tap "Record Zelle for ' + r.ref + '".'
    ].join('\n')
  });
}

function notifyProblem_(why, d) {
  try {
    MailApp.sendEmail(CFG.notify, 'HOME reservation needs a look: ' + why,
      'A website reservation was refused or partly failed.\nReason: ' + why + '\n\nDetails:\n' + JSON.stringify(d || {}, null, 2));
  } catch (x) { console.error(x); }
}

/* ---------- future improvement: add rows to Client Inquiries (only runs when CFG.addRows is true) ---------- */
const H = {
  received: 'date received', name: 'client / contact', contact: 'contact details', ch: 'channel', svc: 'service / event',
  status: 'status', fu: 'next follow-up', act: 'next action', book: 'booking ($)', notes: 'notes / conversation link',
  id: 'event id', due: 'payment due date', upd: 'last updated', by: 'updated by'
};
function addRows_(r) {
  const sh = SpreadsheetApp.getActive().getSheetByName(CFG.tab);
  const lastCol = sh.getLastColumn();
  const headers = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h).trim().toLowerCase());
  const formulas = sh.getRange(1, 1, 1, lastCol).getFormulas()[0];
  const col = {};
  for (const k in H) { col[k] = headers.indexOf(H[k]); if (col[k] < 0) throw new Error('Column not found: ' + H[k]); }
  const locked = new Set(formulas.map((f, i) => (f ? i : -1)).filter(i => i >= 0));
  const data = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), lastCol).getValues();
  const existing = data.filter(row => String(row[col.notes]).toUpperCase().indexOf('BOOKING REF ' + r.ref) >= 0).map(row => String(row[col.id]));
  if (existing.length) return existing;
  let lastRow = 1, maxId = 0;
  data.forEach((row, i) => {
    if (row.some((v, j) => !locked.has(j) && String(v).trim() !== '')) lastRow = i + 2;
    const m = String(row[col.id]).match(/^FC-(\d+)$/); if (m) maxId = Math.max(maxId, +m[1]);
  });
  const fmt = (d, p) => Utilities.formatDate(d, CFG.tz, p);
  const ids = [];
  for (let i = 0; i < r.homes; i++) {
    const id = 'FC-' + String(++maxId).padStart(4, '0'); ids.push(id);
    const st = i < r.stacks;
    const vals = {
      received: fmt(r.at, 'yyyy-MM-dd'), name: r.name + ' (' + r.brokerage + ')', contact: r.email + ' | ' + r.phone, ch: 'Website — Reserve HOME',
      svc: (st ? 'HOME + Stack' : 'HOME') + ' — 2027 HOME promotion (prepaid)', status: 'Retainer Pending', fu: fmt(r.due, 'yyyy-MM-dd'),
      act: 'Check Zelle for ' + r.ref + ' (' + money_(r.total) + ' total). If unpaid by the due date, release the reservation.',
      book: st ? CFG.price.home + CFG.price.stack : CFG.price.home,
      notes: 'Booking ref ' + r.ref + ' · Installation ' + (i + 1) + ' of ' + r.homes + ' · Reservation total ' + money_(r.total) +
        ' · Expires ' + CFG.expiration + ' · Submitted ' + fmt(r.at, 'yyyy-MM-dd HH:mm') + ' CT via website',
      id: id, due: fmt(r.due, 'yyyy-MM-dd'), upd: fmt(new Date(), 'yyyy-MM-dd HH:mm'), by: 'Website (Reserve HOME)'
    };
    for (const k in vals) { if (!locked.has(col[k])) sh.getRange(lastRow + 1 + i, col[k] + 1).setValue(safe_(vals[k])); }
  }
  SpreadsheetApp.flush();
  return ids;
}
// Text that starts like a formula is stored as plain text.
function safe_(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Run once from the editor: approves email permission and confirms setup. Sends nothing. */
function checkSetup() {
  Logger.log('Secret set: ' + !!PropertiesService.getScriptProperties().getProperty('SHARED_SECRET') +
    ' · Emails left today: ' + MailApp.getRemainingDailyQuota() + ' · Add rows: ' + CFG.addRows);
}
