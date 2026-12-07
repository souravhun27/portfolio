/* =========================================================
   Sourav · Portfolio — vanilla JS
   ========================================================= */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;

  /* ---------- footer year ---------- */
  const year = String(new Date().getFullYear());
  $$('#year, .cur-year').forEach(el => { el.textContent = year; });

  /* ---------- headings rise from behind a line ---------- */
  $$('.card-title, .about-text h2, .intro-card h2, .project h3').forEach(h => {
    h.classList.add('rise');
    h.innerHTML = `<span class="rise-in">${h.innerHTML}</span>`;
  });

  /* ---------- reveal on load / scroll (staggered) ---------- */
  const revealEls = $$('.reveal');
  $$('[data-stagger]').forEach(group => {
    $$('.reveal', group).forEach((el, i) => el.style.setProperty('--d', `${Math.min(i, 6) * 90}ms`));
  });
  $$('.skills-card').forEach(card => $$('.chip', card).forEach((chip, i) => chip.style.setProperty('--i', i)));

  const markDone = el => setTimeout(() => el.classList.add('done'), 1600);

  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => { el.classList.add('in', 'done'); });
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        markDone(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  }

  /* keyboard focus reveals its section at once, so focus never lands on something still fading in */
  document.addEventListener('focusin', e => {
    const r = e.target.closest && e.target.closest('.reveal');
    if (r) r.classList.add('in', 'done', 'instant');
  });

  /* ---------- header shadow ---------- */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- nav: sliding underline + active section + mobile menu ---------- */
  const navList  = $('#nav-links');
  const navLinks = $$('a[data-nav]', navList);
  const underline = $('.nav-underline', navList);
  const menuBtn  = $('#menu-btn');
  const sections = ['home', 'projects', 'about', 'resume'].map(id => document.getElementById(id)).filter(Boolean);
  let activeId = 'home';

  function moveUnderline(link) {
    if (!link || !underline) return;
    const pad = 16; // matches link horizontal padding
    underline.style.setProperty('--x', `${link.offsetLeft + pad}px`);
    underline.style.setProperty('--w', `${link.offsetWidth - pad * 2}px`);
    underline.classList.add('ready');
  }
  const activeLink = () => navLinks.find(a => a.dataset.nav === activeId);

  function setActive(id) {
    activeId = id;
    navLinks.forEach(a => {
      const on = a.dataset.nav === id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    moveUnderline(activeLink());
  }

  navLinks.forEach(a => {
    a.addEventListener('mouseenter', () => { if (canHover) moveUnderline(a); });
    a.addEventListener('focus', () => moveUnderline(a));
    a.addEventListener('mouseleave', () => moveUnderline(activeLink()));
    a.addEventListener('blur', () => moveUnderline(activeLink()));
    a.addEventListener('click', () => closeMenu());
  });
  window.addEventListener('resize', () => moveUnderline(activeLink()));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveUnderline(activeLink()));

  function closeMenu() {
    navList.classList.remove('open');
    document.documentElement.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }
  menuBtn.addEventListener('click', () => {
    const open = navList.classList.toggle('open');
    document.documentElement.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); menuBtn.blur(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.navbar')) closeMenu(); });

  function pickActive() {
    if (!sections.length) return;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) return setActive('resume');
    const line = window.innerHeight * 0.4;
    let current = 'home';
    sections.forEach(s => { if (s && s.getBoundingClientRect().top <= line) current = s.id; });
    if (current !== activeId) setActive(current);
  }
  if (sections.length) setActive('home');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { pickActive(); updateScrollBtn(); updateProgress(); ticking = false; });
    if (!scrollBtn) return;
    scrollBtn.classList.add('is-scrolling');
    clearTimeout(scrollIdle);
    scrollIdle = setTimeout(() => scrollBtn.classList.remove('is-scrolling'), 650);
  }, { passive: true });
  let scrollIdle;

  /* ---------- scroll progress line ---------- */
  const progress = $('.progress');
  function updateProgress() {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
  }
  updateProgress();

  /* ---------- floating scroll button ---------- */
  const scrollBtn = $('#scroll-btn');
  function nextSection() {
    const line = 80;
    return sections.find(s => s && s.getBoundingClientRect().top > line + 40);
  }
  function updateScrollBtn() {
    if (!scrollBtn) return;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
    scrollBtn.classList.toggle('up', atBottom);
    scrollBtn.setAttribute('aria-label', atBottom ? 'Scroll back to top' : 'Scroll to next section');
  }
  if (scrollBtn) scrollBtn.addEventListener('click', () => {
    const behavior = reduced ? 'auto' : 'smooth';
    if (scrollBtn.classList.contains('up')) return window.scrollTo({ top: 0, behavior });
    const next = nextSection();
    if (next) next.scrollIntoView({ behavior, block: 'start' });
    else window.scrollTo({ top: document.documentElement.scrollHeight, behavior });
  });
  updateScrollBtn();

  /* ---------- project cards: scroll-triggered zoom for touch ---------- */
  if (!canHover && 'IntersectionObserver' in window && !reduced) {
    const pio = new IntersectionObserver(entries => {
      entries.forEach(e => e.target.classList.toggle('is-active', e.isIntersecting));
    }, { rootMargin: '-35% 0px -35% 0px' });
    $$('.project').forEach(p => pio.observe(p));
  }

  /* ---------- stats count up when they appear ---------- */
  const counters = $$('.stats b').map(el => {
    const text = el.textContent;
    const m = text.match(/^([^\dA-Za-z]*)(\d+(?:\.\d+)?)([^\d]*)$/);
    return m ? { el, text, pre: m[1], num: parseFloat(m[2]), dec: (m[2].split('.')[1] || '').length, post: m[3] } : null;
  }).filter(Boolean);
  if (counters.length && !reduced && 'IntersectionObserver' in window) {
    const fmt = (c, v) => c.pre + v.toFixed(c.dec) + c.post;
    counters.forEach(c => { c.el.textContent = fmt(c, 0); });
    const cio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        const c = counters.find(x => x.el === e.target);
        const t0 = performance.now(), dur = 1400;
        const step = now => {
          const k = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - k, 3);
          c.el.textContent = k < 1 ? fmt(c, c.num * eased) : c.text;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(c => cio.observe(c.el));
  }

  /* ---------- desktop: VIEW cursor on project images + index hover preview ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.documentElement.classList.add('has-cursor');
    const cur = document.createElement('div');
    cur.className = 'cursor-view'; cur.setAttribute('aria-hidden', 'true'); cur.textContent = 'View';
    const prev = document.createElement('div');
    prev.className = 'hover-preview'; prev.setAttribute('aria-hidden', 'true');
    document.body.append(cur, prev);

    let mx = 0, my = 0, cx = 0, cy = 0, px = 0, py = 0;
    window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const loop = () => {
      const k = reduced ? 1 : 0.22;
      cx += (mx - cx) * k; cy += (my - cy) * k;
      px += (mx - px) * (reduced ? 1 : 0.14); py += (my - py) * (reduced ? 1 : 0.14);
      cur.style.translate = `${cx}px ${cy}px`;
      prev.style.translate = `${px}px ${py}px`;
      requestAnimationFrame(loop);
    };
    loop();

    $$('.project .shot').forEach(shot => {
      const demo = shot.closest('.project').querySelector('.btn-dark');
      shot.addEventListener('pointerenter', () => { cx = mx; cy = my; cur.classList.add('on'); });
      shot.addEventListener('pointerleave', () => cur.classList.remove('on'));
      if (demo) shot.addEventListener('click', () => window.open(demo.href, '_blank', 'noopener'));
    });

    $$('.index-list a[data-preview]').forEach(a => {
      const isDark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
      const img = new Image(); img.src = (isDark() && a.dataset.previewDark) || a.dataset.preview; // preload the version for the current theme
      a.addEventListener('pointerenter', () => { px = mx; py = my; const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches; prev.style.backgroundImage = `url("${(dark && a.dataset.previewDark) || a.dataset.preview}")`; prev.classList.add('on'); });
      a.addEventListener('pointerleave', () => prev.classList.remove('on'));
    });
  }

  /* ---------- light / dark toggle ---------- */
  const themeBtn = $('#theme-btn');
  if (themeBtn) {
    const root = document.documentElement;
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
    const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
    const label = () => themeBtn.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
    const metas = $$('meta[name="theme-color"]');
    const syncMeta = () => metas.forEach(m => m.setAttribute('content', isDark() ? '#0c0c0c' : '#ffffff'));
    label();
    if (root.dataset.theme) syncMeta();
    themeBtn.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      root.classList.add('theme-anim');
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* private mode: choice lasts this visit */ }
      label(); syncMeta();
      setTimeout(() => root.classList.remove('theme-anim'), 400);
    });
    systemDark.addEventListener('change', () => { if (!root.dataset.theme) label(); });
  }

  /* ---------- local time in Greater Noida (IST) ---------- */
  const times = $$('.ist-time');
  if (times.length && window.Intl) {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
    const tick = () => { const t = fmt.format(new Date()) + ' IST'; times.forEach(el => { el.textContent = t; }); };
    tick();
    setInterval(tick, 20000);
  }

  /* ---------- rotating role word in the hero ---------- */
  const rot = $('.rotator');
  if (rot) {
    const words = $$('span', rot);
    let i = 0;
    const size = () => { rot.style.width = `${words[i].getBoundingClientRect().width}px`; };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size); else size();
    window.addEventListener('resize', size);
    if (!reduced && words.length > 1) {
      setInterval(() => {
        if (document.hidden) return;
        const out = words[i];
        out.classList.remove('is-on'); out.classList.add('is-out');
        i = (i + 1) % words.length;
        words[i].classList.remove('is-out'); words[i].classList.add('is-on');
        size();
        setTimeout(() => out.classList.remove('is-out'), 650);
      }, 2600);
    }
  }

  /* ---------- magnetic buttons (desktop) ---------- */
  if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.btn, .contact-list .icon-btn > span, .nav-right .icon-btn > span').forEach(el => {
      el.classList.add('magnetic');
      const zone = el.closest('a, button') || el;
      zone.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
        el.classList.add('pulling');
        el.style.translate = `${Math.max(-10, Math.min(10, dx)).toFixed(1)}px ${Math.max(-8, Math.min(8, dy)).toFixed(1)}px`;
      });
      zone.addEventListener('pointerleave', () => { el.classList.remove('pulling'); el.style.translate = ''; });
    });
  }

  /* ---------- first-visit intro: remove once it has lifted ---------- */
  const intro = $('.intro');
  if (intro) {
    if (document.documentElement.classList.contains('intro-on')) {
      intro.addEventListener('animationend', e => { if (e.animationName === 'intro-lift') intro.remove(); });
      setTimeout(() => intro.remove(), 3200);
    } else {
      intro.remove();
    }
  }
})();
