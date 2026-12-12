// "From Daylight to Candlelight" — homepage motion and interactions.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const STORE = 'freya-saved-looks';

function readSaved(): { id: string; title: string }[] {
  try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { return []; }
}
function writeSaved(list: { id: string; title: string }[]) {
  try { localStorage.setItem(STORE, JSON.stringify(list)); } catch { /* storage unavailable: keep in memory only */ }
}

export function initDream() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  initHearts();
  initCenterCards();
  if (reduce) return;

  document.documentElement.classList.add('dream-motion');
  gsap.registerPlugin(ScrollTrigger);
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const small = window.innerWidth < 700;

  /* ---------------- Opening copy ---------------- */
  gsap.to('.dd-reveal', { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out', stagger: 0.14, delay: 0.15 });

  /* ---------------- Sky: daylight → golden hour → dusk → night ---------------- */
  const sky = (target: string, trigger: string, start: string, end: string, vars: gsap.TweenVars = { opacity: 1 }) =>
    gsap.fromTo(target, { opacity: 0 }, { ...vars, ease: 'none', scrollTrigger: { trigger, start, end, scrub: true } });
  // the real sky drifts and slowly warms before the colour layers take over
  gsap.to('.sky__day img', { scale: 1.12, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '#daydream', start: 'top top', endTrigger: '#veil', end: 'bottom top', scrub: true } });
  sky('.sky__gold', '#scale', 'center bottom', 'bottom 30%');
  sky('.sky__rose', '#garden', 'top 90%', 'center 40%');
  sky('.sky__night', '#garden', 'bottom bottom', 'bottom top');
  gsap.fromTo('.sky__night img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#candlelight', start: 'top bottom', endTrigger: '#dream', end: 'bottom bottom', scrub: true } });

  /* ---------------- Act I · balloons ---------------- */
  const balloons = gsap.utils.toArray<HTMLElement>('.balloon');
  balloons.forEach((b, i) => {
    const depth = b.classList.contains('d3') ? 3 : b.classList.contains('d2') ? 2 : 1;
    gsap.to(b, { y: `-=${14 + depth * 10}`, duration: gsap.utils.random(3.2, 5.2), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.37 });
    gsap.to(b, { x: `+=${gsap.utils.random(-18, 18)}`, rotation: gsap.utils.random(-5, 5), duration: gsap.utils.random(5, 8), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.23 });
    // rise on scroll, nearer balloons faster
    gsap.to(b, { yPercent: -60 - depth * 70, ease: 'none', scrollTrigger: { trigger: '#daydream', start: 'top top', end: 'bottom top', scrub: true } });
    b.addEventListener('click', () => release(b));
  });
  function release(b: HTMLElement) {
    if (b.dataset.flying) return;
    b.dataset.flying = '1';
    const img = b.querySelector('img');
    gsap.to(img, { y: '-110vh', x: gsap.utils.random(-120, 120), rotation: gsap.utils.random(-25, 25), duration: gsap.utils.random(3.2, 4.4), ease: 'power1.in',
      onComplete: () => {
        gsap.set(img, { y: '60vh', x: 0, rotation: 0, opacity: 0 });
        gsap.to(img, { y: 0, opacity: 1, duration: 3, delay: 1.5, ease: 'power2.out', onComplete: () => { delete b.dataset.flying; } });
      } });
  }
  if (fine) {
    const layers = balloons.map((b) => ({ el: b, d: b.classList.contains('d3') ? 34 : b.classList.contains('d2') ? 20 : 9 }));
    const movers = layers.map(({ el }) => ({ x: gsap.quickTo(el.querySelector('img'), 'x', { duration: 1.4, ease: 'power3' }) }));
    window.addEventListener('pointermove', (e) => {
      if (window.scrollY > window.innerHeight) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      layers.forEach((l, i) => movers[i].x(nx * l.d * 2));
    }, { passive: true });
  }
  gsap.to('.act-daydream__inner', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#daydream', start: '30% top', end: 'bottom top', scrub: true } });
  gsap.to('.dd-clouds', { yPercent: 8, xPercent: -3, ease: 'none', scrollTrigger: { trigger: '#daydream', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.dd-hint', { opacity: 0, scrollTrigger: { trigger: '#daydream', start: 'top top', end: '15% top', scrub: true } });

  /* ---------------- Act II · scale ---------------- */
  const st2 = { trigger: '#scale', start: 'top bottom', end: 'bottom top', scrub: true };
  gsap.fromTo('.giant .g1', { xPercent: 18 }, { xPercent: -14, ease: 'none', scrollTrigger: st2 });
  gsap.fromTo('.giant .g2', { xPercent: -10 }, { xPercent: 10, ease: 'none', scrollTrigger: st2 });
  gsap.fromTo('.giant .g3', { xPercent: -16 }, { xPercent: 10, ease: 'none', scrollTrigger: st2 });
  gsap.utils.toArray<HTMLElement>('.drifter').forEach((d, i) => {
    gsap.fromTo(d, { yPercent: 140 + i * 30 }, { yPercent: -200 - i * 50, ease: 'none', scrollTrigger: st2 });
    gsap.to(d, { rotation: i % 2 ? 6 : -6, duration: 3 + i * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    d.addEventListener('click', () => release(d));
  });

  /* ---------------- Act III · the veil ---------------- */
  const veil = gsap.timeline({ scrollTrigger: { trigger: '#veil', start: 'top top', end: small ? '+=110%' : '+=150%', scrub: 0.6, pin: '.veil__stage', anticipatePin: 1 } });
  veil.fromTo('.organza--front', { xPercent: 0, rotation: 8 }, { xPercent: small ? -360 : -300, rotation: -6, ease: 'none', duration: 1 }, 0)
    .fromTo('.organza--back', { xPercent: -30, rotation: -6 }, { xPercent: 110, rotation: 4, ease: 'none', duration: 1 }, 0)
    .fromTo('.organza--wide', { xPercent: 40, opacity: 0 }, { xPercent: -60, opacity: 0.35, ease: 'none', duration: 1 }, 0)
    .fromTo('.veil__copy', { clipPath: 'inset(0% 0% 0% 55%)', opacity: 0.35 }, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, ease: 'power1.out', duration: 0.32 }, 0);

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
  gsap.fromTo('.flora--left', { x: -120, opacity: 0 }, { x: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '#garden', start: 'top bottom', end: 'top 30%', scrub: true } });
  gsap.fromTo('.flora--right', { x: 120, opacity: 0 }, { x: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '#garden', start: 'top 80%', end: 'center 50%', scrub: true } });
  // a gentle, uneven breeze: each sprig sways on its own rhythm from its stem
  gsap.utils.toArray<HTMLElement>('.sprig').forEach((sp, i) => {
    gsap.to(sp, { rotation: `+=${2.5 + (i % 3)}`, skewX: (i % 2 ? 1.2 : -1.2), duration: 2.8 + (i % 4) * 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.45 });
  });
  gsap.from('.door', { y: 70, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.14, scrollTrigger: { trigger: '.doors', start: 'top 85%' } });
  gsap.from('.services-strip li', { y: 30, opacity: 0, duration: 0.8, ease: 'power2.out', stagger: 0.07, scrollTrigger: { trigger: '.services-strip', start: 'top 85%' } });

  /* ---------------- Act V · candlelight ---------------- */
  const candle = document.querySelector<HTMLElement>('#candlelight');
  const photo = document.querySelector<HTMLElement>('.candle__photo');
  const cursor = document.querySelector<HTMLElement>('.candle-cursor');
  if (candle && photo) {
    gsap.from('.candle__copy > *', { y: 30, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: candle, start: 'top 60%' } });
    // the room slowly comes alive as the visitor arrives: brightness rises, flames gather strength
    gsap.fromTo(photo.querySelector('img'), { filter: 'brightness(0.25) saturate(0.7)', scale: 1.08 }, { filter: 'brightness(1) saturate(1)', scale: 1, ease: 'none', scrollTrigger: { trigger: candle, start: 'top 90%', end: 'top 10%', scrub: true } });
    gsap.fromTo('.flames', { opacity: 0.25 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: candle, start: 'top 80%', end: 'top 20%', scrub: true } });
    const cx = cursor ? gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3' }) : null;
    const cy = cursor ? gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3' }) : null;
    const light = (clientX: number, clientY: number) => {
      const r = photo.getBoundingClientRect();
      photo.style.setProperty('--lx', `${((clientX - r.left) / r.width) * 100}%`);
      photo.style.setProperty('--ly', `${((clientY - r.top) / r.height) * 100}%`);
    };
    candle.addEventListener('pointermove', (e) => { light(e.clientX, e.clientY); cx?.(e.clientX); cy?.(e.clientY); }, { passive: true });
    candle.addEventListener('pointerenter', () => candle.classList.add('is-lit'));
    candle.addEventListener('pointerleave', () => { candle.classList.remove('is-lit'); photo.style.removeProperty('--lx'); photo.style.removeProperty('--ly'); });
  }

  /* ---------------- Act VI · the table ---------------- */
  gsap.from('.placecard', { y: 60, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.placecards', start: 'top 85%' }, clearProps: 'opacity,transform' });
  gsap.from('.review-card', { y: 40, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.reviews', start: 'top 85%' }, clearProps: 'opacity' });

  /* ---------------- Act VII · curtain call ---------------- */
  const ct = gsap.timeline({ scrollTrigger: { trigger: '.act-curtain', start: 'top bottom', end: small ? 'top 15%' : 'top 25%', scrub: 0.5 } });
  ct.fromTo('.velvet--left', { xPercent: 0 }, { xPercent: -88, ease: 'power1.in' }, 0)
    .fromTo('.velvet--right', { xPercent: 0 }, { xPercent: 88, ease: 'power1.in' }, 0)
    .fromTo('.curtain__glow', { opacity: 0.2, scale: 0.7 }, { opacity: 1, scale: 1, ease: 'none' }, 0);

  window.addEventListener('load', () => ScrollTrigger.refresh());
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

/* ---------------- Center place card lifts ---------------- */
function initCenterCards() {
  const row = document.querySelector<HTMLElement>('.placecards');
  if (!row) return;
  const cards = Array.from(row.querySelectorAll<HTMLElement>('.placecard'));
  const pick = () => {
    const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
    let best: HTMLElement | null = null, dist = Infinity;
    cards.forEach((c) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < dist) { dist = d; best = c; } });
    cards.forEach((c) => c.classList.toggle('is-center', c === best));
  };
  let raf = 0;
  row.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pick); }, { passive: true });
  window.addEventListener('resize', pick);
  // start on the second card so there is something on both sides
  requestAnimationFrame(() => {
    const second = cards[1];
    if (second) row.scrollLeft = second.offsetLeft - (row.clientWidth - second.clientWidth) / 2;
    pick();
  });
}
