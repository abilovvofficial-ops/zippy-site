// Zippy — анимации лендинга. Без библиотек.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(min-width: 961px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Шапка: прозрачная над первым экраном, прячется при прокрутке вниз.
  const header = document.querySelector('.header');
  let lastY = scrollY;
  const onHeader = () => {
    const y = scrollY;
    header.classList.toggle('is-solid', y > 40);
    header.classList.toggle('is-hidden', y > 400 && y > lastY && !header.classList.contains('is-open'));
    lastY = y;
  };

  // Меню на телефоне.
  const burger = document.querySelector('.burger');
  burger?.addEventListener('click', () => {
    const open = header.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => {
    header.classList.remove('is-open');
    burger?.setAttribute('aria-expanded', 'false');
  }));

  // Появление блоков.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  // Первый экран: карточка раскрывается на весь экран.
  const hero = document.querySelector('.hero');
  const heroCard = document.querySelector('.hero__card');
  const onHero = () => {
    if (!hero || reduce) return;
    const r = hero.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight));
    heroCard.style.setProperty('--p', p.toFixed(3));
  };

  // «Как это работает»: телефон стоит, шаги и экраны сменяются.
  const story = document.querySelector('.story');
  const steps = [...document.querySelectorAll('.step')];
  const shots = [...document.querySelectorAll('.story .phone__screen img')];
  const bars = [...document.querySelectorAll('.progress i')];
  let current = -1;
  const show = (i) => {
    if (i === current) return;
    current = i;
    steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
    shots.forEach((s, k) => s.classList.toggle('is-on', k === i));
  };
  const onStory = () => {
    if (!story || !desktop.matches) return;
    const r = story.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight));
    const n = steps.length;
    const i = Math.min(n - 1, Math.floor(p * n));
    show(i);
    bars.forEach((b, k) => b.style.setProperty('--f', clamp(p * n - k).toFixed(3)));
  };
  // На телефоне шаги идут списком — экран меняется у шага в центре.
  const stepIo = new IntersectionObserver((entries) => {
    if (desktop.matches) return;
    for (const e of entries) if (e.isIntersecting) show(steps.indexOf(e.target));
  }, { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach((s) => stepIo.observe(s));
  show(0);

  // Боковая навигация подсвечивает текущую секцию.
  const railLinks = [...document.querySelectorAll('.rail a')];
  const sections = railLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const onRail = () => {
    const mid = innerHeight * 0.45;
    let on = 0;
    sections.forEach((s, k) => { if (s.getBoundingClientRect().top <= mid) on = k; });
    railLinks.forEach((a, k) => a.classList.toggle('is-on', k === on));
  };

  // 3D-карточки слегка наклоняются за курсором.
  if (!reduce && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (ev) => {
        const r = el.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onHeader(); onHero(); onStory(); onRail(); ticking = false; });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
})();
