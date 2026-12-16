/* Saved looks: hearts keep inspiration in this browser only. They are never sent with a quote request.
   Shared by the homepage portfolio row and the full Portfolio page so the icon, gestures and wording match. */
const STORE = 'freya-saved-looks';
export const SAVED_TEXT = { on: 'Saved to your looks', off: 'Removed from your looks' };
type Look = { id: string; title: string };

function read(): Look[] {
  try { const v = JSON.parse(localStorage.getItem(STORE) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
function write(list: Look[]) {
  try { localStorage.setItem(STORE, JSON.stringify(list)); } catch { /* storage unavailable: keep in memory only */ }
}

let toastTimer = 0;
function confirm(msg: string) {
  let t = document.querySelector<HTMLElement>('.saved-toast');
  if (!t) {
    t = document.createElement('p');
    t.className = 'saved-toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
    document.body.appendChild(t);
  }
  t.innerHTML = '';
  const h = document.createElement('span'); h.className = 'saved-toast__heart'; h.setAttribute('aria-hidden', 'true'); h.textContent = '♥';
  t.append(h, document.createTextNode(' ' + msg));
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t!.classList.remove('is-on'), 2200);
}

/** cards: elements with data-look and data-title, containing a .heart button and an optional .look-img double-tap area */
export function initSavedLooks(cardSel: string, onChange?: (saved: Look[]) => void) {
  const cards = Array.from(document.querySelectorAll<HTMLElement>(cardSel));
  const bar = document.querySelector<HTMLElement>('.saved-bar');
  const count = document.querySelector<HTMLElement>('.saved-count');
  const word = document.querySelector<HTMLElement>('.saved-word');
  let saved = read();
  const render = () => {
    const ids = new Set(saved.map((s) => s.id));
    cards.forEach((c) => c.querySelector('.heart')?.setAttribute('aria-pressed', String(ids.has(c.dataset.look || ''))));
    if (bar && count && word) {
      bar.hidden = saved.length === 0;
      count.textContent = String(saved.length);
      word.textContent = saved.length === 1 ? 'look' : 'looks';
    }
    onChange?.(saved);
  };
  const toggle = (card: HTMLElement, forceOn = false) => {
    const id = card.dataset.look || '', title = card.dataset.title || id;
    const has = saved.some((s) => s.id === id);
    if (has && forceOn) return;
    saved = has ? saved.filter((s) => s.id !== id) : [...saved, { id, title }];
    write(saved);
    render();
    confirm(has ? SAVED_TEXT.off : SAVED_TEXT.on);
    if (!has) {
      const pop = card.querySelector<HTMLElement>('.heart-pop');
      pop?.classList.remove('go'); void pop?.offsetWidth; pop?.classList.add('go');
    }
  };
  cards.forEach((card) => {
    card.querySelector('.heart')?.addEventListener('click', () => toggle(card));
    const img = card.querySelector<HTMLElement>('.look-img');
    img?.addEventListener('dblclick', () => toggle(card, true));
    let last = 0;
    img?.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - last < 320) { e.preventDefault(); toggle(card, true); last = 0; } else last = now;
    });
  });
  render();
  return { get: () => saved };
}
