/* Sero motion: Lenis smooth scroll + GSAP ScrollTrigger. The page is complete without this file. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  // smooth scroll
  let lenis = null;
  const mn = document.getElementById('mnav');
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      if (mn) mn.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: -76, duration: 1.4, force: true });
    }));
    if (mn) mn.addEventListener('toggle', () => { mn.open ? lenis.stop() : lenis.start(); });
  }

  const rise = (targets, trigger, extra = {}) => gsap.to(targets, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger, start: 'top 85%' }, ...extra });

  // headlines rise word by word
  document.querySelectorAll('.roasters h2, .menu h2, .craft h2, .story h2, .visit h2').forEach((h) => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
    gsap.fromTo(h.querySelectorAll('.w > span'), { yPercent: 115, y: 0 }, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.07, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  // hero: the photograph drifts slower than the page, the words lift away
  const hs = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero > .frame', { yPercent: 14, ease: 'none', scrollTrigger: hs });
  gsap.to('.hero .container > div:first-child', { y: -70, opacity: 0.25, ease: 'none', scrollTrigger: hs });

  // roasters, menu, visit: calm staggered reveals
  rise('.roasters__lead p', '.roasters__lead');
  rise('.names li', '.names', { stagger: 0.1 });
  rise('.menu__head .search', '.menu__head');
  gsap.utils.toArray('.cat').forEach((c) => rise(c.querySelectorAll('li'), c, { stagger: 0.07 }));
  rise('.menu__note', '.menu__note', { start: 'top 92%' });
  rise('.visit__addr, .visit .actions', '.visit__addr', { stagger: 0.12 });
  rise('.hours > div', '.hours', { stagger: 0.12 });
  rise('.chips li', '.chips', { stagger: 0.06 });
  rise('.visit__deliver', '.visit__deliver');
  gsap.to('.footer__mark', { opacity: 1, y: 0, duration: 1.3, ease: 'power4.out', scrollTrigger: { trigger: '.footer', start: 'top 90%' } });

  // story: the leaf curtain opens as you arrive
  const story = document.querySelector('.story');
  const curtain = { k: 1 };
  gsap.to(curtain, { k: 0, ease: 'none', onUpdate: () => {
    const r = curtain.k;
    story.style.setProperty('--curtain', `inset(${10 * r}% ${6 * r}% 0 ${6 * r}% round ${64 * r}px)`);
  }, scrollTrigger: { trigger: story, start: 'top 90%', end: 'top 10%', scrub: true } });
  gsap.fromTo('.sqft', { opacity: 0, scale: 0.7, rotation: -12 }, { opacity: 1, scale: 1, rotation: 0, duration: 1.3, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.sqft', start: 'top 85%' } });
  gsap.to('.story .container > div:first-child p', { opacity: 1, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: '.story h2', start: 'top 70%' } });

  // craft: the signature, three arches dealt out from one pile
  const mm = gsap.matchMedia();
  const tools = gsap.utils.toArray('.tool');
  const fr = (t) => t.querySelector('.frame');
  const inner = (t) => t.querySelector('.frame > img');
  mm.add('(min-width: 60.01rem)', () => {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.craft__grid', start: 'top 80%', end: 'top 10%', scrub: 0.8, invalidateOnRefresh: true } });
    tools.forEach((t, i) => {
      tl.fromTo(fr(t), { clipPath: `inset(0% 0% 0% 0% round 999px 999px 24px 24px)`, x: () => tools[1].offsetLeft - t.offsetLeft, y: () => i === 1 ? 0 : tools[1].offsetTop - t.offsetTop, rotation: (i - 1) * 7, scale: 0.92 },
        { x: 0, y: 0, rotation: 0, scale: 1, duration: 1 }, 0.2);
      tl.to(inner(t), { scale: 1, duration: 1.2 }, 0);
      tl.fromTo([t.querySelector('h3'), t.querySelector('p')], { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.5 }, 1.05);
    });
    tools.forEach((t) => gsap.to(inner(t), { yPercent: 6, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } }));
    return () => { tools.forEach((t) => gsap.set([fr(t), inner(t), t.querySelector('h3'), t.querySelector('p')], { clearProps: 'all' })); };
  });
  mm.add('(max-width: 60rem)', () => {
    tools.forEach((t) => {
      const st = { trigger: t, start: 'top 85%' };
      gsap.to(fr(t), { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.2, ease: 'power3.out', scrollTrigger: st });
      gsap.to(inner(t), { scale: 1, duration: 1.4, ease: 'power3.out', scrollTrigger: st });
      gsap.to([t.querySelector('h3'), t.querySelector('p')], { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: st });
    });
  });


  // ---- extras: scroll progress, hero char reveal + zoom, steam, roaster ticker, count-up, board sway ----
  const bar = document.createElement('div');
  bar.className = 'progress';
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // hero headline: letters rise from a mask
  document.querySelectorAll('.hero h1 span').forEach((line) => {
    line.style.animation = 'none';
    const t = line.textContent;
    line.innerHTML = [...t].map((ch) => `<i class="ch" style="display:inline-block;overflow:clip;vertical-align:top;padding-bottom:0.12em;margin-bottom:-0.12em"><i style="display:inline-block;font-style:normal">${ch}</i></i>`).join('');
    line.setAttribute('aria-label', t);
  });
  gsap.fromTo('.hero h1 .ch > i', { yPercent: 115, rotate: 8 }, { yPercent: 0, rotate: 0, duration: 1.1, ease: 'power4.out', stagger: 0.035, delay: 0.15 });
  gsap.fromTo('.hero > .frame img', { scale: 1.25 }, { scale: 1.02, duration: 2.4, ease: 'power3.out' });
  gsap.to('.hero > .frame img', { scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // steam wisps rising off the cup
  const hero = document.querySelector('.hero');
  for (let i = 0; i < 5; i++) {
    const s = document.createElement('i');
    s.className = 'steam';
    s.style.left = `${52 + Math.random() * 22}%`;
    s.style.top = `${38 + Math.random() * 10}%`;
    hero.appendChild(s);
    gsap.fromTo(s, { y: 40, scale: 0.5, opacity: 0 }, { y: -170, scale: 1.7, opacity: 0.7, duration: 3.6 + Math.random() * 1.6, ease: 'sine.out', repeat: -1, delay: i * 0.8, repeatDelay: 0.2, keyframes: undefined, onRepeat: () => {} });
    gsap.to(s, { opacity: 0, duration: 1.2, delay: 2.6 + i * 0.8, repeat: -1, repeatDelay: 2.6 + Math.random(), ease: 'none', overwrite: false });
  }

  // roaster ticker band: drifts on its own and speeds up with scroll
  const rosters = ['DAK Coffee Roasters', '7000Steps', 'Roast Coffee Roasters', 'Datura', 'Small Batch', 'V60 by hand', 'Espresso yourself'];
  const band = document.createElement('div');
  band.className = 'ticker';
  band.setAttribute('aria-hidden', 'true');
  const track = document.createElement('div');
  track.className = 'ticker__track';
  track.innerHTML = [...rosters, ...rosters, ...rosters, ...rosters].map((r) => `<span>${r}</span>`).join('');
  band.appendChild(track);
  hero.after(band);
  const half = () => track.scrollWidth / 2;
  let tx = 0, boost = 0;
  ScrollTrigger.create({ onUpdate: (self) => { boost = gsap.utils.clamp(-14, 14, self.getVelocity() / 140); } });
  gsap.ticker.add(() => {
    boost *= 0.92;
    tx -= 0.7 + Math.abs(boost);
    if (tx <= -half()) tx += half();
    gsap.set(track, { x: tx });
  });

  // the board sways a little as you scroll away from it
  gsap.to('.board', { y: 36, rotation: 4, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // 150 to 200 counts up
  const sq = document.querySelector('.sqft b');
  if (sq) {
    const m = sq.textContent.match(/(\d+) to (\d+)/);
    if (m) {
      const a = +m[1], b = +m[2], o = { a: 0, b: 0 };
      const full = sq.textContent;
      gsap.to(o, { a, b, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: '.sqft', start: 'top 80%' },
        onUpdate: () => { sq.textContent = `${Math.round(o.a)} to ${Math.round(o.b)}`; }, onComplete: () => { sq.textContent = full; } });
    }
  }

  // menu items nudge in from the side as they pass the middle of the screen
  gsap.utils.toArray('.names li').forEach((li, i) => {
    gsap.fromTo(li, { x: i % 2 ? 24 : -24 }, { x: 0, ease: 'none', scrollTrigger: { trigger: li, start: 'top 95%', end: 'top 60%', scrub: true } });
  });

  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  document.querySelectorAll('img').forEach((i) => { if (!i.complete) i.addEventListener('load', refresh, { once: true }); });
})();
