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

  /* ---------- live project drawings ---------- */
  (() => {
    const arts = $$('.shot.live');
    if (!arts.length) return;
    const visible = new Map();
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => visible.set(e.target, e.isIntersecting)), { threshold: 0.15 }) : null;
    arts.forEach(a => { visible.set(a, !io); if (io) io.observe(a); });
    const live = a => !reduced && visible.get(a) && !document.hidden;
    const q = (a, s) => a.querySelector(s), qa = (a, s) => Array.from(a.querySelectorAll(s));
    const loop = (a, ms, fn) => setInterval(() => { if (live(a)) fn(); }, ms);

    /* Harbour: windows come alive; a request travels from raised to resolved */
    const hb = $('.shot.live[data-art="harbour"]');
    if (hb) {
      const wins = qa(hb, '.win'), stages = qa(hb, '.stage'), labels = qa(hb, '.stage-l');
      const req = q(hb, '.req'), pulse = q(hb, '.pulse'), call = q(hb, '.callout'), fl = q(hb, '.req-floor'), iss = q(hb, '.req-issue'), prog = q(hb, '.prog');
      const xs = stages.map(c => +c.getAttribute('cx'));
      const issues = ['Corridor light', 'Leaking tap', 'AC not cooling', 'Door lock', 'Lift button'];
      let target = null, stage = 0, n = 0;
      const pick = () => {
        if (target) target.classList.remove('target');
        target = wins[(Math.random() * wins.length) | 0];
        target.classList.add('target'); target.classList.remove('on');
        const x = +target.getAttribute('x') + 12, y = +target.getAttribute('y') + 13;
        pulse.setAttribute('cx', x); pulse.setAttribute('cy', y);
        call.setAttribute('x1', x + 16); call.setAttribute('y1', y); call.setAttribute('x2', 600); call.setAttribute('y2', y);
        fl.setAttribute('x', 610); fl.setAttribute('y', y - 6); fl.textContent = 'FLOOR ' + target.dataset.f;
        iss.setAttribute('x', 610); iss.setAttribute('y', y + 26); iss.textContent = issues[n++ % issues.length];
        req.classList.remove('done');
      };
      const setStage = s => {
        stage = s;
        stages.forEach((c, i) => c.classList.toggle('reached', i <= s));
        labels.forEach((t, i) => t.classList.toggle('reached', i <= s));
        prog.setAttribute('x2', xs[Math.max(0, s)]);
        if (s === 3) { req.classList.add('done'); target.classList.remove('target'); target.classList.add('on'); }
      };
      wins.forEach(w => { if (Math.random() < 0.3) w.classList.add('on'); });
      pick(); setStage(reduced ? 2 : 0);
      loop(hb, 1700, () => { if (stage === 3) { pick(); setStage(0); } else setStage(stage + 1); });
      loop(hb, 900, () => { const w = wins[(Math.random() * wins.length) | 0]; if (w !== target) w.classList.toggle('on'); });
    }

    /* RogMitra: cases change; bars re-explain each prediction */
    const rm = $('.shot.live[data-art="rogmitra"]');
    if (rm) {
      const cases = [
        ['Pneumonia', 0.82, [['Persistent cough', .36], ['Fever', .28], ['Fatigue', .12], ['Loss of appetite', .06], ['Headache', -.04]], [.74, .89]],
        ['Malaria', 0.77, [['Chills', .31], ['High fever', .26], ['Sweating', .18], ['Headache', .08], ['Cough', -.05]], [.66, .85]],
        ['Typhoid', 0.71, [['Prolonged fever', .29], ['Abdominal pain', .21], ['Weakness', .11], ['Constipation', .07], ['Rash', -.06]], [.58, .80]],
      ];
      const dx = q(rm, '.dx'), prob = q(rm, '.prob'), bars = qa(rm, '.bar'), syms = qa(rm, '.sym'), vals = qa(rm, '.val'), band = q(rm, '.band'), conf = q(rm, '.conf');
      const ZERO = 330, SCALE = 760, X = v => 330 + v * 380;
      let k = 0, mid = .82, spread = [.74, .89];
      const show = c => {
        const [name, p, rows, ci] = cases[c];
        [dx, prob, ...syms, ...vals].forEach(t => t.classList.add('swap'));
        bars.forEach(b => { b.style.transform = 'scaleX(0)'; });
        setTimeout(() => {
          dx.textContent = name; prob.textContent = p.toFixed(2);
          rows.forEach(([lab, v], i) => {
            const w = Math.abs(v) * SCALE, b = bars[i];
            b.classList.toggle('neg', v < 0);
            b.setAttribute('width', w); b.setAttribute('x', v < 0 ? ZERO - w : ZERO);
            syms[i].textContent = lab.toUpperCase();
            vals[i].textContent = (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2);
            vals[i].setAttribute('x', v < 0 ? ZERO - w - 10 : ZERO + w + 12);
            vals[i].setAttribute('text-anchor', v < 0 ? 'end' : 'start');
          });
          mid = p; spread = ci;
          band.setAttribute('x1', X(ci[0])); band.setAttribute('x2', X(ci[1])); conf.setAttribute('cx', X(p));
          [dx, prob, ...syms, ...vals].forEach(t => t.classList.remove('swap'));
          bars.forEach((b, i) => setTimeout(() => { b.style.transform = 'scaleX(1)'; }, reduced ? 0 : 90 * i));
        }, reduced ? 0 : 450);
      };
      show(0);
      loop(rm, 4200, () => { k = (k + 1) % cases.length; show(k); });
      loop(rm, 320, () => { const r = spread[0] + Math.random() * (spread[1] - spread[0]); conf.setAttribute('cx', X(mid * 0.6 + r * 0.4)); });
    }

    /* AdShield: clean -> perturbed (fooled, flagged) -> defended */
    const ad = $('.shot.live[data-art="adshield"]');
    if (ad) {
      const px = qa(ad, '.pert .px'), base = px.map(r => +r.dataset.v);
      const pred = q(ad, '.pred'), tag = q(ad, '.tag'), scan = q(ad, '.scan');
      const x0 = 482, x1 = 482 + 16 * 13;
      let phase = 0, noise = 0, sx = x0;
      const paint = () => px.forEach((r, i) => {
        const v = Math.max(0, Math.min(1, base[i] + (Math.random() - .5) * noise));
        r.setAttribute('fill-opacity', (v * 0.95).toFixed(3));
      });
      const setPhase = p => {
        phase = p;
        if (p === 0) { noise = 0; pred.textContent = 'Retriever'; pred.classList.remove('fooled'); tag.textContent = 'CLEAN INPUT'; }
        if (p === 1) { noise = 0.62; pred.textContent = 'Panda'; pred.classList.add('fooled'); tag.textContent = 'FOOLED — SCANNING'; sx = x0; scan.classList.add('on'); }
        if (p === 2) { tag.textContent = 'ATTACK DETECTED'; scan.classList.remove('on'); }
        if (p === 3) { pred.textContent = 'Retriever'; pred.classList.remove('fooled'); tag.textContent = 'DEFENDED'; }
        paint();
      };
      setPhase(reduced ? 1 : 0);
      loop(ad, 2100, () => setPhase((phase + 1) % 4));
      loop(ad, 110, () => {
        if (noise) paint();
        if (phase === 1) { sx = Math.min(x1, sx + 12); scan.setAttribute('x1', sx); scan.setAttribute('x2', sx); }
      });
    }

    /* Lumen: a drifting constellation; links light up as if retrieved */
    const lu = $('.shot.live[data-art="lumen"]');
    if (lu) {
      const nodes = qa(lu, '.node'), edges = qa(lu, '.edge');
      const home = nodes.map(g => { const m = g.getAttribute('transform').match(/translate\(([\d.]+) ([\d.]+)\)/); return [+m[1], +m[2]]; });
      const ph = nodes.map((_, i) => [i * 1.7, i * 2.3, 0.00045 + (i % 4) * 0.00011]);
      const pos = home.map(p => p.slice());
      const hubs = edges.filter(e => e.classList.contains('hub'));
      let h = 0;
      const frame = t => {
        if (live(lu)) {
          nodes.forEach((g, i) => {
            const a = i === 0 ? 3 : 9;
            pos[i][0] = home[i][0] + Math.sin(t * ph[i][2] + ph[i][0]) * a;
            pos[i][1] = home[i][1] + Math.cos(t * ph[i][2] * 1.3 + ph[i][1]) * a;
            g.setAttribute('transform', `translate(${pos[i][0].toFixed(1)} ${pos[i][1].toFixed(1)})`);
          });
          edges.forEach(e => {
            const a = pos[+e.dataset.a], b = pos[+e.dataset.b];
            e.setAttribute('x1', a[0].toFixed(1)); e.setAttribute('y1', a[1].toFixed(1));
            e.setAttribute('x2', b[0].toFixed(1)); e.setAttribute('y2', b[1].toFixed(1));
          });
        }
        requestAnimationFrame(frame);
      };
      if (!reduced) requestAnimationFrame(frame);
      const light = () => {
        hubs.forEach(e => e.classList.remove('hl')); nodes.forEach(n => n.classList.remove('hl'));
        const e = hubs[h++ % hubs.length]; e.classList.add('hl'); nodes[+e.dataset.b].classList.add('hl');
      };
      light();
      loop(lu, 1600, light);
    }
  })();
})();
