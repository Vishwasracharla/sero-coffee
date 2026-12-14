/* Sero: menu tabs, mobile menu and string lights always work; everything below the reduced-motion check is the scroll show. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  let lenis = null;

  /* ---------- mobile menu (always) ---------- */
  const mnav = $('#mnav');
  if (mnav) {
    mnav.addEventListener('click', (e) => { if (e.target.closest('.mnav__sheet a')) mnav.open = false; });
    document.addEventListener('click', (e) => { if (mnav.open && !mnav.contains(e.target)) mnav.open = false; });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && mnav.open) { mnav.open = false; $('summary', mnav).focus(); } });
  }

  /* ---------- menu tabs (always) ---------- */
  const menu = $('.menu'), panels = $$('.mp'), tabs = $('.tabs');
  if (menu && tabs && panels.length) {
    menu.classList.add('has-tabs');
    const btns = panels.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab'); b.textContent = p.dataset.name;
      b.id = `tab-${i}`; b.setAttribute('aria-controls', `mp-${i}`); b.setAttribute('aria-selected', 'false'); b.tabIndex = -1;
      p.id = `mp-${i}`; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
      tabs.appendChild(b); return b;
    });
    const showTab = (n, animate) => {
      btns.forEach((b, i) => { b.setAttribute('aria-selected', String(i === n)); b.tabIndex = i === n ? 0 : -1; });
      panels.forEach((p, i) => { p.hidden = i !== n; });
      btns[n].scrollIntoView({ block: 'nearest', inline: 'center' });
      if (animate && window.gsap && !reduce) {
        gsap.fromTo($$('li', panels[n]), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.03, ease: 'power3.out', clearProps: 'transform' });
        gsap.fromTo($('.mp__fig', panels[n]), { opacity: 0, scale: 0.92, rotation: -3 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.4)', clearProps: 'transform' });
      }
      if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 60);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => showTab(i, true));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        showTab(n, true); btns[n].focus();
      });
    });
    showTab(0, false);
  }

  /* ---------- string lights (always, lit by default) ---------- */
  const lights = $('.lights');
  let bulbs = [];
  if (lights) {
    const N = 7, seg = 1200 / N;
    let d = `M0 6`;
    for (let i = 0; i < N; i++) d += ` Q${i * seg + seg / 2} 64 ${(i + 1) * seg} 6`;
    lights.innerHTML = `<svg viewBox="0 0 1200 70" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#5b3922" stroke-width="2"/></svg>`;
    for (let i = 0; i < N; i++) for (const t of [0.2, 0.5, 0.8]) {
      const x = (i + t) / N * 100, y = (2 * (1 - t) * t * 64 + 6 * ((1 - t) ** 2 + t ** 2)) * (44 / 70) + 2;
      const b = document.createElement('b'); b.style.left = x + '%'; b.style.top = y + 'px'; lights.appendChild(b); bulbs.push(b);
    }
  }

  /* ---------- scroll show ---------- */
  if (reduce || !hasGsap) return;
  const root = document.documentElement;
  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : $(id);
      if (el === null) return;
      e.preventDefault();
      if (mnav) mnav.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: id === '#top' ? 0 : -70, duration: 1.6, force: true });
    }));
    if (mnav) mnav.addEventListener('toggle', () => (mnav.open ? lenis.stop() : lenis.start()));
  }

  $$('.split').forEach((h) => {
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  });
  const mani = $('#mani');
  if (mani) mani.innerHTML = mani.textContent.trim().split(/\s+/).map((w) => `<span class="mw">${w}</span>`).join(' ');
  gsap.set('.split .w > span, .hp i, .foot__word i', { y: 0, yPercent: 115 });

  gsap.to('.bar', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  $$('.split').forEach((h) => {
    gsap.to($$('.w > span', h), { yPercent: 0, duration: 1.2, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* ----- hero geometry: the oval is the Sero sign; it opens to the whole screen ----- */
  const small = () => innerWidth < 992;
  const cy = () => (small() ? 62 : 53);
  const restClip = () => (small()
    ? `ellipse(${innerWidth * 0.36}px ${innerHeight * 0.26}px at 50% ${cy()}%)`
    : `ellipse(${innerWidth * 0.13}px ${innerHeight * 0.31}px at 50% ${cy()}%)`);
  const fullClip = () => `ellipse(${innerWidth * 1.05}px ${innerHeight * 1.05}px at 50% ${cy()}%)`;
  const oval = $('.oval');

  const heroIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hp i', { yPercent: 0, duration: 1.2, stagger: 0.09 }, 0)
      .fromTo(oval, { clipPath: () => `ellipse(0px 0px at 50% ${cy()}%)` }, { clipPath: restClip, duration: 1.6, ease: 'expo.out' }, 0.1)
      .fromTo('.oval img', { scale: 1.5 }, { scale: 1.12, duration: 2, ease: 'power3.out' }, 0.1)
      .fromTo('.hero__tag', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 1 }, 0.7)
      .fromTo('.orb', { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 1.2, stagger: 0.15, ease: 'back.out(1.6)' }, 0.5)
      .fromTo('.badge', { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 1.2, ease: 'back.out(1.4)' }, 0.8)
      .fromTo(['.hero__sub', '.hero__hint'], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.9);
    tl.call(() => $('.hero__word').classList.add('is-in'));
  };
  const n = { v: 0 };
  const numEl = $('#preN');
  const done = () => { if (lenis) lenis.start(); $('.pre').style.display = 'none'; ScrollTrigger.refresh(); };
  const pre = gsap.timeline({ onComplete: done });
  pre.to(n, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => { numEl.textContent = Math.round(n.v); } })
    .to('.pre__fill', { yPercent: -100, duration: 1.7, ease: 'power2.inOut' }, 0)
    .to('.pre__sign', { scale: 1.12, duration: 0.5, ease: 'back.out(2)' }, '>-0.1')
    .to('.pre', { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut' }, '>0.15')
    .call(heroIntro, null, '<0.3');
  gsap.set('.pre__fill', { yPercent: 0 });

  const stage = $('.hero__stage');
  const hero = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: () => '+=' + Math.round(innerHeight * (small() ? 1.05 : 1.3)), pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true },
  });
  hero.to('.hp:first-child', { x: () => -innerWidth * 0.6, opacity: 0, duration: 0.55 }, 0)
    .to('.hp:last-child', { x: () => innerWidth * 0.6, opacity: 0, duration: 0.55 }, 0)
    .to('.orb--a', { x: () => -innerWidth * 0.55, y: -90, scale: 0.5, duration: 0.7 }, 0)
    .to('.orb--b', { x: () => innerWidth * 0.55, y: -60, scale: 0.5, duration: 0.7 }, 0)
    .to(['.badge', '.hero__sub', '.hero__hint', '.hero__tag'], { opacity: 0, duration: 0.3 }, 0)
    .fromTo(oval, { clipPath: restClip }, { clipPath: fullClip, duration: 1 }, 0.05)
    .fromTo('.oval img', { scale: 1.12 }, { scale: 1, duration: 1 }, 0.05)
    .to('.oval__veil', { opacity: 1, duration: 0.4 }, 0.6)
    .fromTo('.oval__line', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.4 }, 0.7)
    .to({}, { duration: 0.35 });

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const qa = gsap.quickTo('.orb--a', 'xPercent', { duration: 0.8 }), qb = gsap.quickTo('.orb--b', 'xPercent', { duration: 0.8 });
    addEventListener('pointermove', (e) => { const k = e.clientX / innerWidth - 0.5; qa(k * -22); qb(k * 26); });
    const cur = $('.cursor');
    const mx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' }), my = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
    addEventListener('pointermove', (e) => { mx(e.clientX); my(e.clientY); });
    $$('a, button, summary').forEach((el) => { el.addEventListener('pointerenter', () => cur.classList.add('is-big')); el.addEventListener('pointerleave', () => cur.classList.remove('is-big')); });
    $$('.btn--big, .nav__cta').forEach((b) => {
      const bx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), by = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * 0.3); by((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener('pointerleave', () => { bx(0); by(0); });
    });
  }

  /* ----- ticker ----- */
  const track = $('.ticker__track');
  let tx = 0, boost = 0;
  ScrollTrigger.create({ onUpdate: (s) => { boost = gsap.utils.clamp(-16, 16, s.getVelocity() / 130); } });
  gsap.ticker.add(() => {
    boost *= 0.92; tx -= 0.8 + Math.abs(boost);
    const half = track.scrollWidth / 2;
    if (tx <= -half) tx += half;
    gsap.set(track, { x: tx });
  });

  /* ----- manifesto ----- */
  gsap.fromTo('.mw', { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: '.mani__text', start: 'top 82%', end: 'bottom 52%', scrub: true } });
  gsap.from('.mani__by', { y: 30, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.mani__by', start: 'top 92%' } });

  /* ----- the pour: roasters roll, the glass fills layer by layer, the board lands ----- */
  const pour = $('.pour');
  pour.classList.add('is-pinned');
  const li = $$('#roll li');
  const rollUl = $('#roll');
  const lh = () => li[0].offsetHeight;
  const setOn = (k) => li.forEach((el, i) => el.classList.toggle('is-on', i === k));
  setOn(0);
  const L = (c, fromY, toY, toH) => [c, { attr: { y: fromY, height: 0 } }, { attr: { y: toY, height: toH }, duration: 0.25 }];
  gsap.set('.stream', { opacity: 0, attr: { d: 'M100 -20V-20' }, stroke: '#9c1f1a' });
  const pt = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: pour, start: 'top top', end: () => '+=' + Math.round(innerHeight * (small() ? 2 : 2.4)), pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (s) => setOn(Math.min(li.length - 1, Math.round(Math.min(1, s.progress / 0.85) * (li.length - 1)))) },
  });
  pt.to(rollUl, { y: () => -lh() * (li.length - 1), duration: 0.85 }, 0)
    .to('.stream', { opacity: 1, duration: 0.03 }, 0)
    .to('.stream', { attr: { d: 'M100 -20V256' }, duration: 0.05 }, 0.02)
    .fromTo('.l--1', { attr: { y: 318, height: 0 } }, { attr: { y: 256, height: 62 }, duration: 0.25 }, 0.05)
    .to('.stream', { stroke: '#f6ead2', duration: 0.02 }, 0.3)
    .to('.stream', { attr: { d: 'M100 -20V176' }, duration: 0.05 }, 0.3)
    .fromTo('.l--2', { attr: { y: 256, height: 0 } }, { attr: { y: 176, height: 80 }, duration: 0.25 }, 0.3)
    .to('.stream', { stroke: '#8fae2e', duration: 0.02 }, 0.55)
    .to('.stream', { attr: { d: 'M100 -20V70' }, duration: 0.05 }, 0.55)
    .fromTo('.l--3', { attr: { y: 176, height: 0 } }, { attr: { y: 70, height: 106 }, duration: 0.25 }, 0.55)
    .fromTo('.l--4', { attr: { y: 70, height: 0 } }, { attr: { y: 58, height: 14 }, duration: 0.05 }, 0.8)
    .to('.stream', { attr: { d: 'M100 60V60' }, opacity: 0, duration: 0.06 }, 0.8)
    .fromTo('#board', { y: () => innerHeight * 0.7, rotation: -9, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.15, ease: 'back.out(1.4)' }, 0.85)
    .fromTo('.board > *', { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.02, duration: 0.05 }, 0.92)
    .to({}, { duration: 0.1 });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const board = $('#board');
    const rx = gsap.quickTo(board, 'rotationX', { duration: 0.6 }), ry = gsap.quickTo(board, 'rotationY', { duration: 0.6 });
    gsap.set(board, { transformPerspective: 700 });
    board.addEventListener('pointermove', (e) => { const r = board.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 16); rx(-((e.clientY - r.top) / r.height - 0.5) * 16); });
    board.addEventListener('pointerleave', () => { rx(0); ry(0); });
  }

  /* ----- after dark: the page dims, the string lights come on, the reel slides ----- */
  const reel = $('.reel'), rtrack = $('.reel__track');
  reel.classList.add('is-pinned');
  gsap.fromTo(reel, { backgroundColor: '#c6d45e' }, { backgroundColor: '#1b100a', ease: 'none', immediateRender: true, scrollTrigger: { trigger: reel, start: 'top 90%', end: 'top 25%', scrub: true } });
  gsap.fromTo($$('.reel__head h2, .reel__head p', reel), { color: '#5b3922' }, { color: (i, t) => (t.tagName === 'H2' ? '#f4a93b' : '#f7e6c4'), ease: 'none', scrollTrigger: { trigger: reel, start: 'top 90%', end: 'top 25%', scrub: true } });
  gsap.fromTo(bulbs, { opacity: 0.08, scale: 0.6 }, { opacity: 1, scale: 1, stagger: { each: 0.05, from: 'start' }, ease: 'none', scrollTrigger: { trigger: reel, start: 'top 85%', end: 'top 20%', scrub: true } });
  bulbs.forEach((b, i) => gsap.to(b, { opacity: 0.7, duration: 0.6 + (i % 5) * 0.25, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.13 }));
  const dist = () => Math.max(0, rtrack.scrollWidth - innerWidth + 24);
  const panelEls = $$('.panel');
  const rn = $('#reelN');
  const slide = gsap.to(rtrack, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: reel, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (s) => { rn.textContent = String(Math.min(panelEls.length, Math.round(s.progress * (panelEls.length - 1)) + 1)).padStart(2, '0'); } },
  });
  panelEls.forEach((p) => {
    gsap.fromTo($('img', p), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
    gsap.fromTo(p, { rotation: 2.5, y: 30 }, { rotation: 0, y: 0, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 105%', end: 'left 60%', scrub: true } });
  });

  /* ----- menu, bites ----- */
  gsap.from('.menu__lead, .tabs', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.menu__lead', start: 'top 90%' } });
  gsap.from($$('.mp:not([hidden]) li'), { y: 24, opacity: 0, duration: 0.8, stagger: 0.04, ease: 'power3.out', scrollTrigger: { trigger: '.panels', start: 'top 85%' } });
  gsap.from('.bites__lead', { y: 30, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.bites__lead', start: 'top 90%' } });
  $$('.card').forEach((c, i) => {
    gsap.from(c, { y: 90, opacity: 0, rotation: i % 2 ? 4 : -4, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } });
    gsap.fromTo($('.card__img img', c), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ----- visit + footer ----- */
  gsap.from('.visit__col > *, .facts > div', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.visit__grid', start: 'top 85%' } });
  gsap.to('.foot__word i', { yPercent: 0, duration: 1.3, stagger: 0.09, ease: 'power4.out', scrollTrigger: { trigger: '.foot__word', start: 'top 92%' } });

  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  $$('img').forEach((i) => { if (!i.complete) i.addEventListener('load', refresh, { once: true }); });
})();
