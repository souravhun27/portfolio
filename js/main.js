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
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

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
  const sections = ['home', 'about', 'projects', 'resume'].map(id => document.getElementById(id));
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
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }
  menuBtn.addEventListener('click', () => {
    const open = navList.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); menuBtn.blur(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.navbar')) closeMenu(); });

  function pickActive() {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) return setActive('resume');
    const line = window.innerHeight * 0.4;
    let current = 'home';
    sections.forEach(s => { if (s && s.getBoundingClientRect().top <= line) current = s.id; });
    if (current !== activeId) setActive(current);
  }
  setActive('home');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { pickActive(); updateScrollBtn(); ticking = false; });
  }, { passive: true });

  /* ---------- floating scroll button ---------- */
  const scrollBtn = $('#scroll-btn');
  function nextSection() {
    const line = 80;
    return sections.find(s => s && s.getBoundingClientRect().top > line + 40);
  }
  function updateScrollBtn() {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
    scrollBtn.classList.toggle('up', atBottom);
    scrollBtn.setAttribute('aria-label', atBottom ? 'Scroll back to top' : 'Scroll to next section');
  }
  scrollBtn.addEventListener('click', () => {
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
})();
