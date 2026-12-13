// "From Daylight to Candlelight" — homepage motion and interactions.
// Nothing here depends on the visitor's clock: every visit gets the full daylight-to-candlelight arc.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const STORE = 'freya-saved-looks';
const BUFFER = 24; // px kept clear around every word and control

function readSaved(): { id: string; title: string }[] {
  try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { return []; }
}
function writeSaved(list: { id: string; title: string }[]) {
  try { localStorage.setItem(STORE, JSON.stringify(list)); } catch { /* storage unavailable: keep in memory only */ }
}

export function initDream() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  initHearts();
  initCarousel(reduce);
  initHeaderNight();
  fitBlooms();
  if (reduce) return;

  document.documentElement.classList.add('dream-motion');
  gsap.registerPlugin(ScrollTrigger);
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const small = window.innerWidth < 700;

  /* ---------------- Opening copy ---------------- */
  gsap.to('.dd-reveal', { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out', stagger: 0.12, delay: 0.1 });

  /* ---------------- One continuous sky ----------------
     The real cloud photograph keeps drifting through Act II and the veil while a translucent
     peach wash rises from below, so the clouds stay visible as daylight warms. */
  const sky = (target: string, trigger: string, start: string, end: string, to = 1) =>
    gsap.fromTo(target, { opacity: 0 }, { opacity: to, ease: 'none', scrollTrigger: { trigger, start, end, scrub: true } });
  gsap.fromTo('.sky__day img', { scale: 1.06, yPercent: 0 }, { scale: 1.22, yPercent: -9, ease: 'none', scrollTrigger: { trigger: '#daydream', start: 'top top', endTrigger: '#garden', end: 'top top', scrub: true } });
  sky('.sky__gold', '#scale', 'top 60%', 'bottom 20%');
  sky('.sky__rose', '#garden', 'top 85%', 'top 15%');
  // dusty rose deepens to green-black after the arches and before the service links appear
  gsap.fromTo('.sky__night', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '.doors', start: 'center 35%', endTrigger: '.svc-links', end: 'top 80%', scrub: true } });
  gsap.fromTo('.sky__night img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#candlelight', start: 'top bottom', endTrigger: '#dream', end: 'bottom bottom', scrub: true } });

  /* ---------------- Act I · balloons ---------------- */
  const balloons = gsap.utils.toArray<HTMLElement>('.balloon');
  balloons.forEach((b, i) => {
    const depth = b.classList.contains('d3') ? 3 : b.classList.contains('d2') ? 2 : 1;
    const float = b.querySelector<HTMLElement>('.float');
    // slow, uneven drift: separate vertical bob and sideways sway, each on its own rhythm
    gsap.to(float, { y: `-=${10 + depth * 8}`, duration: gsap.utils.random(4.2, 6.4), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.37 });
    gsap.to(float, { x: `+=${gsap.utils.random(-14, 14)}`, rotation: gsap.utils.random(-4, 4), duration: gsap.utils.random(6.5, 9.5), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.23 });
    // drift away as the visitor scrolls: up and out toward the nearest side, never through the centre
    const side = parseFloat(getComputedStyle(b).left) + b.offsetWidth / 2 < window.innerWidth / 2 ? -1 : 1;
    gsap.to(b, { yPercent: -40 - depth * 50, xPercent: side * (20 + depth * 15), ease: 'none', scrollTrigger: { trigger: '#daydream', start: 'top top', end: 'bottom top', scrub: true } });
    b.addEventListener('click', () => release(b));
  });
  function release(b: HTMLElement) {
    if (b.dataset.flying) return;
    b.dataset.flying = '1';
    const img = b.querySelector('img');
    gsap.to(img, { y: '-110vh', x: gsap.utils.random(-120, 120), rotation: gsap.utils.random(-20, 20), duration: gsap.utils.random(4, 5.2), ease: 'power1.in',
      onComplete: () => {
        gsap.set(img, { y: '60vh', x: 0, rotation: 0, opacity: 0 });
        gsap.to(img, { y: 0, opacity: 1, duration: 3.4, delay: 1.5, ease: 'power2.out', onComplete: () => { delete b.dataset.flying; } });
      } });
  }
  if (fine) {
    const movers = balloons.map((b) => ({ d: b.classList.contains('d3') ? 30 : b.classList.contains('d2') ? 18 : 8, x: gsap.quickTo(b.querySelector('img'), 'x', { duration: 1.6, ease: 'power3' }) }));
    window.addEventListener('pointermove', (e) => {
      if (window.scrollY > window.innerHeight) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      movers.forEach((m) => m.x(nx * m.d * 2));
    }, { passive: true });
  }
  keepClear(balloons, '#daydream', '.act-daydream__inner .eyebrow, .dream-title__script, .dream-title__serif, .dream-tagline, .dd-intro, .dd-ctas .btn, .promo-pill a, .dd-hint');

  gsap.to('.act-daydream__inner', { yPercent: -24, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#daydream', start: '35% top', end: 'bottom top', scrub: true } });
  gsap.to('.dd-clouds', { yPercent: 8, xPercent: -3, ease: 'none', scrollTrigger: { trigger: '#daydream', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.dd-hint', { opacity: 0, scrollTrigger: { trigger: '#daydream', start: 'top top', end: '15% top', scrub: true } });

  /* ---------------- Act II · scale (balloons pass behind the words) ---------------- */
  const st2 = { trigger: '#scale', start: 'top bottom', end: 'bottom top', scrub: true };
  // gentle editorial drift, small enough that no letter ever leaves the frame
  gsap.fromTo('.giant .g1', { xPercent: 3 }, { xPercent: -3, ease: 'none', scrollTrigger: st2 });
  gsap.fromTo('.giant .g2', { xPercent: -4 }, { xPercent: 4, ease: 'none', scrollTrigger: st2 });
  gsap.fromTo('.giant .g3', { xPercent: -3 }, { xPercent: 3, ease: 'none', scrollTrigger: st2 });
  const drifters = gsap.utils.toArray<HTMLElement>('.drifter');
  drifters.forEach((d, i) => {
    const av = d.querySelector<HTMLElement>('.avoid');
    av?.style.setProperty('--sx', String([1, -0.96, 1.04][i % 3]));
    av?.style.setProperty('--sy', String([1.04, 1, 0.97][i % 3]));
    gsap.fromTo(d, { yPercent: 140 + i * 30 }, { yPercent: -200 - i * 50, ease: 'none', scrollTrigger: st2 });
    gsap.to(d, { rotation: i % 2 ? 4 : -4, duration: 5 + i * 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    d.addEventListener('click', () => release(d));
  });
  keepClear(drifters, '#scale', '.scale__note');

  /* ---------------- Act III · the veil: the chiffon drifts slowly behind the words ---------------- */
  gsap.to('.chiffon', { y: -14, rotation: 1.2, scale: 1.02, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.fromTo('.chiffon', { yPercent: 4, xPercent: -3, opacity: 0.4 }, { yPercent: -4, xPercent: 2, opacity: 1, ease: 'none', scrollTrigger: { trigger: '#veil', start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
  gsap.from('.veil__copy > *', { y: 26, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '#veil', start: 'top 75%' } });

  /* ---------------- Ribbon: speed follows scrolling ---------------- */
  const track = document.querySelector<HTMLElement>('.ribbon .marquee__track');
  if (track) {
    const loop = gsap.to(track, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ trigger: '.ribbon', start: 'top bottom', end: 'bottom top', onUpdate: (s) => {
      const v = Math.min(Math.abs(s.getVelocity()) / 300, 8);
      gsap.to(loop, { timeScale: 1 + v, duration: 0.3, overwrite: true });
      gsap.to(loop, { timeScale: 1, duration: 1.4, delay: 0.3 });
    } });
  }

  /* ---------------- Act IV · the garden ---------------- */
  // the blooms grow into the scene from their own side, then breathe very gently
  const grow = (sel: string, x: number, rot: number, origin: string, trig: string, start: string, end: string) =>
    gsap.fromTo(sel, { opacity: 0, x, rotation: rot, scale: 0.86 }, { opacity: 1, x: 0, rotation: 0, scale: 1, transformOrigin: origin, ease: 'power1.out', scrollTrigger: { trigger: trig, start, end, scrub: 1.2 } });
  grow('.bloom--baccara img', -60, -6, '0% 50%', '.bloom--baccara', 'top 95%', 'top 40%');
  grow('.bloom--ranunculus img', 60, 5, '100% 80%', '.bloom-row', 'top 95%', 'top 45%');
  grow('.bloom--sprig img', -40, -9, '0% 100%', '.bloom-row', 'top 80%', 'top 30%');
  gsap.to('.bloom', { rotation: 0.8, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 100%', stagger: 1.5 });
  gsap.from('.door', { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.14, scrollTrigger: { trigger: '.doors', start: 'top 85%' } });
  gsap.from('.svc-links li', { y: 20, opacity: 0, duration: 0.7, ease: 'power2.out', stagger: 0.05, scrollTrigger: { trigger: '.svc-links', start: 'top 88%' } });

  /* ---------------- Act V · candlelight ---------------- */
  const candle = document.querySelector<HTMLElement>('#candlelight');
  const photo = document.querySelector<HTMLElement>('.candle__photo');
  if (candle && photo) {
    gsap.from('.candle__copy > *', { y: 30, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: candle, start: 'top 60%' } });
    // the room comes alive as the visitor arrives
    gsap.fromTo(photo.querySelector('img'), { filter: 'brightness(0.25) saturate(0.7)', scale: 1.08 }, { filter: 'brightness(1) saturate(1)', scale: 1, ease: 'none', scrollTrigger: { trigger: candle, start: 'top 90%', end: 'top 10%', scrub: true } });
    gsap.fromTo('.flames', { opacity: 0.25 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: candle, start: 'top 80%', end: 'top 20%', scrub: true } });
    const light = (clientX: number, clientY: number) => {
      const r = photo.getBoundingClientRect();
      photo.style.setProperty('--lx', `${((clientX - r.left) / r.width) * 100}%`);
      photo.style.setProperty('--ly', `${((clientY - r.top) / r.height) * 100}%`);
    };
    if (fine) {
      candle.addEventListener('pointermove', (e) => { light(e.clientX, e.clientY); }, { passive: true });
      let over = 0, dim = 0;
      photo.addEventListener('pointerenter', () => { over = 1; });
      photo.addEventListener('pointerleave', () => { over = 0; });
      gsap.ticker.add(() => { dim += (over - dim) * 0.06; photo.style.setProperty('--dim', dim.toFixed(3)); });
    } else {
      // touch: a gentle base glow that wanders slowly among the candles, and follows a finger when touched
      const glow = { x: 66, y: 70 };
      const wander = gsap.to(glow, { keyframes: [{ x: 58, y: 74 }, { x: 76, y: 62 }, { x: 84, y: 76 }, { x: 66, y: 70 }], duration: 14, ease: 'sine.inOut', repeat: -1,
        onUpdate: () => { photo.style.setProperty('--lx', `${glow.x}%`); photo.style.setProperty('--ly', `${glow.y}%`); } });
      candle.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) { wander.pause(); light(t.clientX, t.clientY); } }, { passive: true });
      candle.addEventListener('touchend', () => { gsap.delayedCall(2.5, () => wander.resume()); }, { passive: true });
    }
  }

  /* ---------------- Act VI · the table ---------------- */
  gsap.from('.placecard', { y: 60, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.placecards', start: 'top 85%' }, clearProps: 'opacity,transform' });
  gsap.from('.review-card', { y: 40, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.reviews', start: 'top 85%' }, clearProps: 'opacity' });

  /* ---------------- Act VII · curtain call ----------------
     The stage holds while full velvet panels part slowly from the centre to their natural place
     (further out on narrow screens, so they always clear the words); only then does the text appear. */
  const curtainCopy = document.querySelector<HTMLElement>('.curtain__copy');
  const W = (el: Element) => (el as HTMLElement).offsetWidth;
  const clearX = (el: Element, side: 1 | -1) => {
    const box = curtainCopy?.getBoundingClientRect();
    const h2 = curtainCopy?.querySelector('h2')?.getBoundingClientRect();
    if (!box || !h2) return 0;
    const left = Math.min(h2.left, box.left + (box.width - h2.width) / 2), right = window.innerWidth - left;
    const edge = W(el) * 0.58; // widest reach of the drape across the text's height band
    const room = side < 0 ? left - 24 - edge : window.innerWidth - right - 24 - edge;
    return room >= 0 ? 0 : side < 0 ? room : -room;
  };
    const ct = gsap.timeline({ scrollTrigger: { trigger: '.curtain__stage', start: 'top top', end: small ? '+=80%' : '+=110%', pin: true, scrub: 1.4, invalidateOnRefresh: true, anticipatePin: 1 } });
  // closed flat panels draw apart, gathering (compressing) toward each side, then hand over to the full drapes
  const flatEnd = (el: Element) => gsap.utils.clamp(0.12, 1, (W(el) * 0.5) / (window.innerWidth * 0.505));
  ct.set('.velvet', { opacity: 0 }, 0)
    .fromTo('.drape--left', { scaleX: 1, x: 0 }, { scaleX: (_i: number) => flatEnd(document.querySelector('.velvet--left')!), x: 0, ease: 'power1.inOut', duration: 1 }, 0.12)
    .fromTo('.drape--right', { scaleX: 1, x: 0 }, { scaleX: (_i: number) => flatEnd(document.querySelector('.velvet--right')!), x: 0, ease: 'power1.inOut', duration: 1 }, 0.12)
    .fromTo('.velvet--left', { x: (_i: number, el: Element) => clearX(el, -1) }, { x: (_i: number, el: Element) => clearX(el, -1), duration: 0.01 }, 0.12)
    .fromTo('.velvet--right', { x: (_i: number, el: Element) => clearX(el, 1) }, { x: (_i: number, el: Element) => clearX(el, 1), duration: 0.01 }, 0.12)
    .to('.velvet', { opacity: 1, ease: 'sine.inOut', duration: 0.42 }, 0.7)
    .to('.drape', { opacity: 0, ease: 'sine.in', duration: 0.36 }, 0.82)
    .fromTo('.curtain__glow', { opacity: 0.1, scale: 0.6 }, { opacity: 1, scale: 1, ease: 'none', duration: 1 }, 0.12)
    .fromTo('.curtain__copy', { opacity: 0, y: 24 }, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.3 }, 1.14)
    .to({}, { duration: 0.15 });

  initLantern(fine);

  // triggers were created before the veil's pin: sort them by page position so every start/end accounts for the pinned spacing
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  window.addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
}

/* ---------------- Keep moving balloons clear of words and controls ----------------
   Every frame, while their act is on screen, each balloon is measured against the live boxes of
   the protected elements (plus BUFFER). If it would touch one, it is eased out of the way along the
   shortest path; once clear it drifts gently back toward its own place. A pointer touching a
   balloon gives it a soft push that settles back the same way. */
function keepClear(items: HTMLElement[], scope: string, protectSel: string) {
  const area = document.querySelector<HTMLElement>(scope);
  if (!area || !items.length) return;
  const state = items.map(() => ({ ax: 0, ay: 0, nx: 0, ny: 0 }));
  const hostOf = (el: HTMLElement) => el.querySelector<HTMLElement>('.avoid') ?? el; // never animated by GSAP
  let pointer: { x: number; y: number } | null = null;
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pointer = { x: e.clientX, y: e.clientY }; }, { passive: true });

  gsap.ticker.add(() => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const ar = area.getBoundingClientRect();
    if (ar.bottom < 0 || ar.top > vh) return;
    const shields = Array.from(document.querySelectorAll<HTMLElement>(protectSel))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.bottom > -BUFFER && r.top < vh + BUFFER && r.right > 0 && r.left < vw)
      .map((r) => ({ l: r.left - BUFFER, t: r.top - BUFFER, r: r.right + BUFFER, b: r.bottom + BUFFER }));
    items.forEach((el, i) => {
      if (el.offsetParent === null) return;
      const s = state[i];
      const img = el.querySelector('img') || el;
      const rr = img.getBoundingClientRect();
      // the balloon's box without our own offset, shrunk to the visible sphere (images carry a little air)
      const padX = rr.width * 0.12, padY = rr.height * 0.1;
      const box = { l: rr.left - s.ax - s.nx + padX, t: rr.top - s.ay - s.ny + padY, r: rr.right - s.ax - s.nx - padX, b: rr.bottom - s.ay - s.ny - padY };
      let tx = 0, ty = 0;
      for (let pass = 0; pass < 3; pass++) {
        let moved = false;
        for (const sh of shields) {
          const l = box.l + tx, r = box.r + tx, t = box.t + ty, b = box.b + ty;
          if (r <= sh.l || l >= sh.r || b <= sh.t || t >= sh.b) continue;
          const options = [
            { dx: sh.l - r, dy: 0 }, { dx: sh.r - l, dy: 0 },
            { dx: 0, dy: sh.t - b }, { dx: 0, dy: sh.b - t },
          ].sort((a, c) => Math.abs(a.dx) + Math.abs(a.dy) - (Math.abs(c.dx) + Math.abs(c.dy)));
          tx += options[0].dx; ty += options[0].dy; moved = true;
        }
        if (!moved) break;
      }
      // quick to step aside, slow to come home
      const k = Math.abs(tx) > Math.abs(s.ax) || Math.abs(ty) > Math.abs(s.ay) ? 0.35 : 0.04;
      s.ax += (tx - s.ax) * k; s.ay += (ty - s.ay) * k;
      // contact with the pointer: a soft push away, then an unhurried return
      if (pointer && pointer.x > rr.left && pointer.x < rr.right && pointer.y > rr.top && pointer.y < rr.bottom) {
        const cx = (rr.left + rr.right) / 2, cy = (rr.top + rr.bottom) / 2;
        const dx = cx - pointer.x, dy = cy - pointer.y, len = Math.hypot(dx, dy) || 1;
        s.nx += (dx / len) * 2.2; s.ny += (dy / len) * 2.2;
      }
      s.nx *= 0.965; s.ny *= 0.965;
      const host = hostOf(el);
      host.style.setProperty('--ax', `${(s.ax + s.nx).toFixed(1)}px`);
      host.style.setProperty('--ay', `${(s.ay + s.ny).toFixed(1)}px`);
    });
  });
}

/* ---------------- Candlelight through the whole dark botanical environment ----------------
   One warm light follows the pointer (smoothly, never switching on or off at a section edge) from
   the moment the dark foliage appears, through the blooms, services, quote and candles, and fades
   as the portfolio arrives. It reveals a brighter copy of the foliage beneath the pointer. On touch
   screens it drifts slowly on its own. */
function initLantern(fine: boolean) {
  const lantern = document.querySelector<HTMLElement>('.lantern');
  const dot = document.querySelector<HTMLElement>('.candle-cursor');
  const doors = document.querySelector('.doors'), links = document.querySelector('.svc-links'), table = document.querySelector('#table');
  if (!lantern || !doors || !links || !table) return;
  const fadeIn = ScrollTrigger.create({ trigger: doors, start: 'center 35%', endTrigger: links, end: 'top 80%' });
  const fadeOut = ScrollTrigger.create({ trigger: table, start: 'top 70%', end: 'top 10%' });
  const target = { x: window.innerWidth * 0.62, y: window.innerHeight * 0.55 };
  const pos = { ...target }, dotPos = { ...target };
  if (fine) window.addEventListener('pointermove', (e) => { target.x = e.clientX; target.y = e.clientY; }, { passive: true });
  const t0 = performance.now();
  gsap.ticker.add(() => {
    const y = window.scrollY;
    const a = gsap.utils.clamp(0, 1, (y - fadeIn.start) / Math.max(1, fadeIn.end - fadeIn.start)) * (1 - gsap.utils.clamp(0, 1, (y - fadeOut.start) / Math.max(1, fadeOut.end - fadeOut.start)));
    if (!fine) { // ambient drift for touch screens
      const t = (performance.now() - t0) / 1000;
      target.x = window.innerWidth * (0.5 + 0.28 * Math.sin(t * 0.13));
      target.y = window.innerHeight * (0.52 + 0.2 * Math.sin(t * 0.09 + 1.3));
    }
    pos.x += (target.x - pos.x) * 0.1; pos.y += (target.y - pos.y) * 0.1;
    dotPos.x += (target.x - dotPos.x) * 0.35; dotPos.y += (target.y - dotPos.y) * 0.35;
    lantern.style.opacity = (a * (fine ? 1 : 0.7)).toFixed(3);
    lantern.style.setProperty('--lx', `${pos.x.toFixed(1)}px`);
    lantern.style.setProperty('--ly', `${pos.y.toFixed(1)}px`);
    if (dot) {
      dot.style.setProperty('--glow', fine ? a.toFixed(3) : '0');
      dot.style.transform = `translate(${dotPos.x.toFixed(1)}px, ${dotPos.y.toFixed(1)}px)`;
    }
  });
}

/* ---------------- Header turns to translucent espresso once candlelight begins ---------------- */
function initHeaderNight() {
  const candle = document.querySelector('#candlelight');
  const dream = document.querySelector('#dream');
  if (!candle || !dream) return;
  const root = document.documentElement;
  const update = () => {
    const header = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 80;
    const links = document.querySelector('.svc-links');
    const top = (links ?? candle).getBoundingClientRect().top;
    root.classList.toggle('header-night', top <= window.innerHeight * 0.88); void dream;
    const garden = document.querySelector('#garden');
    if (garden) root.classList.toggle('intro-done', garden.getBoundingClientRect().top <= header + 4);
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* ---------------- Heart-a-look (works with or without motion) ---------------- */
function initHearts() {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.placecard'));
  const bar = document.querySelector<HTMLElement>('.saved-bar');
  const count = document.querySelector<HTMLElement>('.saved-count');
  const word = document.querySelector<HTMLElement>('.saved-word');
  let saved = readSaved();
  const render = () => {
    const ids = new Set(saved.map((s) => s.id));
    cards.forEach((c) => c.querySelector('.heart')?.setAttribute('aria-pressed', String(ids.has(c.dataset.look || ''))));
    if (bar && count && word) {
      bar.hidden = saved.length === 0;
      count.textContent = String(saved.length);
      word.textContent = saved.length === 1 ? 'look' : 'looks';
    }
  };
  const toggle = (card: HTMLElement, forceOn = false) => {
    const id = card.dataset.look || '', title = card.dataset.title || id;
    const has = saved.some((s) => s.id === id);
    if (has && forceOn) return;
    saved = has ? saved.filter((s) => s.id !== id) : [...saved, { id, title }];
    writeSaved(saved);
    render();
    if (!has) {
      const pop = card.querySelector('.heart-pop');
      pop?.classList.remove('go'); void (pop as HTMLElement | null)?.offsetWidth; pop?.classList.add('go');
    }
  };
  cards.forEach((card) => {
    card.querySelector('.heart')?.addEventListener('click', () => toggle(card));
    const img = card.querySelector<HTMLElement>('.placecard__img');
    img?.addEventListener('dblclick', () => toggle(card, true));
    let last = 0;
    img?.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - last < 320) { e.preventDefault(); toggle(card, true); last = 0; } else last = now;
    });
  });
  render();
}

/* ---------------- Portfolio row: centre card lifts, arrows, click a side card to centre it ---------------- */
function initCarousel(reduce: boolean) {
  const row = document.querySelector<HTMLElement>('.placecards');
  if (!row) return;
  const cards = Array.from(row.querySelectorAll<HTMLElement>('.placecard'));
  const prev = document.querySelector<HTMLButtonElement>('.pc-prev');
  const next = document.querySelector<HTMLButtonElement>('.pc-next');
  let current = 0;
  const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth';
  const centreOn = (i: number, instant = false) => {
    const c = cards[Math.max(0, Math.min(cards.length - 1, i))];
    if (!c) return;
    row.scrollTo({ left: c.offsetLeft - (row.clientWidth - c.clientWidth) / 2, behavior: instant ? 'auto' : behavior });
  };
  const pick = () => {
    const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
    let dist = Infinity;
    cards.forEach((c, i) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < dist) { dist = d; current = i; } });
    cards.forEach((c, i) => c.classList.toggle('is-center', i === current));
    if (prev) prev.disabled = current === 0;
    if (next) next.disabled = current === cards.length - 1;
  };
  let raf = 0;
  row.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pick); }, { passive: true });
  window.addEventListener('resize', pick);
  prev?.addEventListener('click', () => centreOn(current - 1));
  next?.addEventListener('click', () => centreOn(current + 1));
  cards.forEach((c, i) => c.querySelector('.placecard__img')?.addEventListener('click', () => { if (i !== current) centreOn(i); }));
  row.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); centreOn(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); centreOn(current - 1); }
  });
  row.tabIndex = 0;
  row.setAttribute('aria-label', 'Recent work. Use the arrow keys to move between events.');
  requestAnimationFrame(() => { centreOn(1, true); pick(); });
}

/* ---------------- Keep the garden blooms off the words ----------------
   The dark roses sit beside the heading on wide screens. Measure the heading's real line boxes;
   if the flowers would come within 24px, shrink them a little, and if that is not enough,
   let the heading drop below them instead. */
function fitBlooms() {
  const bloom = document.querySelector<HTMLElement>('.bloom--baccara');
  const heading = document.querySelector<HTMLElement>('#garden h2');
  const eyebrow = document.querySelector<HTMLElement>('#garden .garden__head .eyebrow');
  if (!bloom || !heading) return;
  const lines = () => {
    const rects: DOMRect[] = [];
    for (const el of [heading, eyebrow]) {
      if (!el) continue;
      const range = document.createRange(); range.selectNodeContents(el);
      rects.push(...Array.from(range.getClientRects()));
    }
    return rects;
  };
  const touches = () => {
    const r = bloom.getBoundingClientRect();
    return lines().some((t) => r.right + 24 > t.left && r.left - 24 < t.right && r.bottom + 24 > t.top && r.top - 24 < t.bottom);
  };
  const fit = () => {
    bloom.style.removeProperty('width'); bloom.style.removeProperty('margin-bottom');
    let w = bloom.offsetWidth;
    while (touches() && w > 220) { w -= 16; bloom.style.width = `${w}px`; }
    if (touches()) { bloom.style.removeProperty('width'); bloom.style.marginBottom = '1rem'; }
  };
  fit();
  window.addEventListener('resize', fit);
  document.fonts?.ready.then(fit);
}
