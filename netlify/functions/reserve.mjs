// POST /api/reserve — receives a 2027 HOME promotion reservation from /reserve-home.
//
// Everything that matters is decided here, on the server, never trusted from the browser:
// prices and the total, the 3-HOME limit, one balloon stack per HOME at most, the promotion
// deadline, the 48-hour payment window and the booking reference.
//
// It then asks the Apps Script attached to Valerie's workbook to send the two emails
// (Valerie's notification and the customer's reservation email). Nothing private lives on
// the public site: the script address and secret are Netlify environment variables.
//   RESERVE_SCRIPT_URL  the Apps Script web app URL (…/exec)
//   RESERVE_SECRET      the same value as SHARED_SECRET in the Apps Script project

import { randomInt } from 'node:crypto';
import { PROMO, quote, paymentDue } from '../../src/data/promo-home.mjs';

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});
const fail = (msg, code = 400) => json(code, { ok: false, error: msg });

const str = (v, max = 120) => String(v ?? '').trim().slice(0, max);
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newRef = () => 'HOME-' + Array.from({ length: 6 }, () => ALPHA[randomInt(ALPHA.length)]).join('');

export function validate(d, nowMs) {
  if (nowMs > Date.parse(PROMO.deadline)) return { error: 'closed' };
  if (str(d.website)) return { error: 'spam' };                         // honeypot
  const r = {
    name: str(d.name), brokerage: str(d.brokerage), email: str(d.email).toLowerCase(), phone: str(d.phone, 40),
    homes: Number(d.homes), stacks: Number(d.stacks), agree: d.agree === true, token: str(d.token, 64),
  };
  const bad = [];
  if (!r.name) bad.push('your full name');
  if (!r.brokerage) bad.push('your brokerage or team');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) bad.push('a valid email address');
  if (r.phone.replace(/\D/g, '').length < 10) bad.push('a 10-digit phone number');
  if (!r.agree) bad.push('agreement to the promotional terms');
  if (bad.length) return { error: 'Please add ' + bad.join(', ') + '.' };
  if (!Number.isInteger(r.homes) || r.homes < 1 || r.homes > PROMO.maxHomes)
    return { error: `Each reservation can include 1 to ${PROMO.maxHomes} HOME installations.` };
  if (!Number.isInteger(r.stacks) || r.stacks < 0 || r.stacks > r.homes)
    return { error: 'You can add up to one branded balloon stack per HOME installation.' };
  if (!/^[a-z0-9-]{16,64}$/i.test(r.token)) return { error: 'Please refresh the page and try again.' };
  r.total = quote(r.homes, r.stacks);
  return r;
}

// Where this request came from. Only freyacompany.xyz is live; any other address
// (a Netlify preview link) is a test, and its emails are marked TEST.
const LIVE_HOSTS = new Set(['freyacompany.xyz', 'www.freyacompany.xyz']);
const hostOf = (event) => String(event.headers?.['x-forwarded-host'] || event.headers?.host || '').split(',')[0].trim().toLowerCase();

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return fail('Method not allowed', 405);
  const host = hostOf(event);
  // Preview and deploy-specific links (anything--freyacompany.netlify.app) are for reviewing the site only:
  // nothing is emailed or recorded from them.
  if (/--freyacompany\.netlify\.app$/.test(host)) return fail('This is a staging preview. Reservations can only be made on freyacompany.xyz.', 403);
  let d;
  try { d = JSON.parse(event.body || '{}'); } catch { return fail('Please refresh the page and try again.'); }

  const now = Date.now();
  const r = validate(d, now);
  if (r.error === 'closed') return fail(`The 2027 HOME promotion closed on ${PROMO.deadlineText}.`, 410);
  if (r.error === 'spam') return json(200, { ok: true, ref: newRef(), total: 0 }); // quietly drop bots
  if (r.error) return fail(r.error);

  const site = LIVE_HOSTS.has(host) ? 'https://freyacompany.xyz' : (host ? `https://${host}` : 'https://freyacompany.xyz');
  const due = paymentDue(now);
  const reservation = {
    ref: newRef(), token: r.token, name: r.name, brokerage: r.brokerage, email: r.email, phone: r.phone,
    homes: r.homes, stacks: r.stacks, total: r.total, submittedAt: new Date(now).toISOString(), due: due.toISOString(),
    termsVersion: PROMO.termsVersion,
    // One source for payment details: the email script uses exactly what the page shows.
    zelle: { name: PROMO.zelle.name, contact: PROMO.zelle.contact, qrUrl: site + PROMO.zelle.qrEmail },
    test: !LIVE_HOSTS.has(host),
    siteUrl: site,
  };

  // .trim() so a stray space or line break pasted into Netlify can't break the match.
  const url = (process.env.RESERVE_SCRIPT_URL || '').trim();
  const secret = (process.env.RESERVE_SECRET || '').trim();
  if (!url || !secret) { console.error('reserve: RESERVE_SCRIPT_URL / RESERVE_SECRET not set'); return fail('Reservations are not open yet. Please try again soon.', 503); }

  let out = null;
  for (let attempt = 1; attempt <= 2 && !out; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'follow',
        body: JSON.stringify({ secret, reservation }),
      });
      const o = await res.json().catch(() => null);
      if (o && o.ok) out = o;
      else {
        console.error('reserve: script answered', res.status, JSON.stringify(o));
        if (o && o.error === 'forbidden') console.error('reserve: RESERVE_SECRET in Netlify does not match SHARED_SECRET in Apps Script');
        if (o && o.error) break;
      }
    } catch (e) { console.error('reserve: attempt', attempt, e.message); }
  }
  if (!out) return fail('We couldn\'t complete your reservation just now. Please try again in a minute, or email freyaco.htx@gmail.com.', 502);

  // The script returns the original reference if this same form was already submitted (double tap, retry).
  return json(200, {
    ok: true, ref: out.ref, total: out.total ?? r.total, homes: r.homes, stacks: r.stacks,
    due: out.due ?? reservation.due, emailed: !!out.emailed,
    zelle: { name: PROMO.zelle.name, contact: PROMO.zelle.contact, qr: PROMO.zelle.qr },
  });
};
