import '@fontsource/dm-serif-display/400.css';
import '@fontsource/dm-serif-display/400-italic.css';
import '@fontsource-variable/inter';
import './style.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Lenis from 'lenis';
import { TEMPLE, SCALES } from './marks.js';
import { site } from './content.mjs';

gsap.registerPlugin(ScrollTrigger, SplitText, MorphSVGPlugin, DrawSVGPlugin);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const GOLD = '#c0a571';

/* ---------------- Smooth scroll ---------------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.085 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const lockScroll = (on) => {
  if (lenis) on ? lenis.stop() : lenis.start();
  html.classList.toggle('no-scroll', on);
};

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  const target = id === '#top' ? document.body : $(id);
  if (!target) return;
  e.preventDefault();
  lenis ? lenis.scrollTo(id === '#top' ? 0 : target, { offset: -90, duration: 1.4 }) : target.scrollIntoView({ behavior: 'smooth' });
});

/* ---------------- Logo morph: temple ⇄ scales, wordmark ripple ---------------- */
function splitWordmarks() {
  $$('[data-wordmark]').forEach((el) => {
    el.setAttribute('aria-label', el.textContent);
    el.innerHTML = [...el.textContent].map((c) => `<span class="ch" aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  });
}

function bindLogoMorph() {
  $$('[data-logo]').forEach((logo) => {
    const path = $('.mark-path', logo);
    if (!path) return;
    const chars = $$('.ch', logo);
    let ripple;
    const enter = () => {
      gsap.to(path, { morphSVG: SCALES, duration: 0.75, ease: 'power3.inOut', overwrite: true });
      gsap.fromTo(path, { rotate: 0 }, { rotate: 360, transformOrigin: '50% 50%', duration: 0.75, ease: 'power3.inOut' });
      if (!chars.length || reduced) return;
      if (ripple) ripple.kill();
      ripple = gsap
        .timeline()
        .to(chars, { yPercent: -28, color: GOLD, duration: 0.25, ease: 'power2.out', stagger: 0.025 })
        .to(chars, { yPercent: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)', stagger: 0.025 }, 0.25);
    };
    const leave = () => {
      gsap.to(path, { morphSVG: TEMPLE, duration: 0.75, ease: 'power3.inOut', overwrite: true });
      if (chars.length) gsap.to(chars, { color: '', duration: 0.4, stagger: { each: 0.02, from: 'end' }, onComplete: () => gsap.set(chars, { clearProps: 'color' }) });
    };
    logo.addEventListener('mouseenter', enter);
    logo.addEventListener('mouseleave', leave);
    logo.addEventListener('focus', enter);
    logo.addEventListener('blur', leave);
  });
}

/* ---------------- Loader (first visit) ---------------- */
function runLoader() {
  return new Promise((resolve) => {
    const loader = $('[data-loader]');
    if (!loader) return resolve();
    if (!html.classList.contains('first-visit') || reduced) {
      loader.remove();
      return resolve();
    }
    try { sessionStorage.setItem('as-loaded', '1'); } catch {}
    lockScroll(true);
    const counter = $('[data-loader-count]', loader);
    const count = { v: 0 };
    const parts = (i) => $(`.lp-${i}`, loader);
    const morph = $('.loader-morph', loader);
    const name = SplitText.create($('.loader-name', loader), { type: 'chars', mask: 'chars' });

    gsap.set($$('.loader-parts path', loader), { transformOrigin: '50% 100%' });
    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => {
        loader.remove();
        html.classList.remove('first-visit');
        lockScroll(false);
        resolve();
      },
    });
    tl.to(count, { v: 100, duration: 3.1, ease: 'power2.inOut', onUpdate: () => (counter.textContent = Math.round(count.v)) }, 0)
      .fromTo('.loader-arch', { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 1.4, ease: 'power2.inOut' }, 0)
      .from([parts(5), parts(4)], { scaleX: 0, transformOrigin: '50% 50%', duration: 0.7, stagger: 0.12 }, 0.35)
      .from([parts(2), parts(3)], { scaleY: 0, duration: 0.8, stagger: 0.1 }, 0.6)
      .from(parts(0), { y: -26, autoAlpha: 0, duration: 0.9, ease: 'bounce.out' }, 0.85)
      .from(parts(1), { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(3)' }, 1.45)
      .set(morph, { opacity: 1 }, 1.95)
      .set('.loader-parts', { opacity: 0 }, 1.95)
      .to(morph, { morphSVG: SCALES, duration: 0.7, ease: 'power3.inOut' }, 2.0)
      .to(morph, { morphSVG: TEMPLE, duration: 0.7, ease: 'power3.inOut' }, 2.75)
      .from('.loader-top', { autoAlpha: 0, letterSpacing: '1em', duration: 1.2 }, 1.6)
      .from(name.chars, { yPercent: 110, duration: 0.9, stagger: 0.04 }, 1.75)
      .from('.loader-tag', { autoAlpha: 0, y: 12, duration: 0.8 }, 1.2)
      .to('.loader-inner, .loader-count, .loader-tag', { autoAlpha: 0, y: -30, duration: 0.6, ease: 'power3.in' }, 3.3)
      .to('.loader-cols span', { scaleY: 0, transformOrigin: '50% 0%', duration: 1, ease: 'expo.inOut', stagger: { each: 0.08, from: 'center' } }, 3.55);
  });
}

/* ---------------- Page transitions: five columns rise and fall ---------------- */
function curtainIn() {
  const curtain = $('[data-curtain]');
  if (!html.classList.contains('transitioning') || !curtain) return Promise.resolve();
  try { sessionStorage.removeItem('as-transition'); } catch {}
  return new Promise((resolve) => {
    const cols = $$('.curtain-cols span', curtain);
    gsap.set(cols, { scaleY: 1 });
    gsap
      .timeline({
        onComplete: () => {
          html.classList.remove('transitioning');
          gsap.set([...cols, '.curtain-mark'], { clearProps: 'all' });
          resolve();
        },
      })
      .to('.curtain-mark .mark-path', { morphSVG: TEMPLE, duration: 0.45, ease: 'power2.inOut' }, 0)
      .to('.curtain-mark', { autoAlpha: 0, scale: 0.8, duration: 0.35 }, 0.3)
      .to(cols, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.85, ease: 'expo.inOut', stagger: { each: 0.06, from: 'start' } }, 0.35);
  });
}

function bindPageLeave() {
  const curtain = $('[data-curtain]');
  if (!curtain || reduced) return;
  const cols = $$('.curtain-cols span', curtain);
  const path = $('.curtain-mark .mark-path', curtain);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(a.href, location.href);
    if (a.target === '_blank' || url.origin !== location.origin || a.hasAttribute('download') || /^(mailto|tel):/.test(a.href)) return;
    if (url.pathname === location.pathname) return;
    e.preventDefault();
    try { sessionStorage.setItem('as-transition', '1'); } catch {}
    gsap.set(curtain, { visibility: 'visible' });
    gsap.to('[data-cursor]', { autoAlpha: 0, duration: 0.2 });
    gsap.set(path, { morphSVG: TEMPLE });
    gsap
      .timeline({ onComplete: () => (location.href = url.href) })
      .fromTo(cols, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.7, ease: 'expo.inOut', stagger: { each: 0.06, from: 'end' } })
      .fromTo('.curtain-mark', { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.4 }, 0.45)
      .to(path, { morphSVG: SCALES, duration: 0.5, ease: 'power2.inOut' }, 0.55);
  });
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    html.classList.remove('transitioning');
    gsap.set([curtain, ...cols, '.curtain-mark'], { clearProps: 'all' });
  });
}

/* ---------------- Header + menu ---------------- */
function bindHeader() {
  const header = $('[data-header]');
  if (!header) return;
  let last = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      header.classList.toggle('is-scrolled', y > 30);
      header.classList.toggle('is-hidden', y > 400 && y > last && !html.classList.contains('menu-open'));
      last = y;
    },
  });
  gsap.to('[data-progress]', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');
  if (!toggle || !menu) return;
  const tl = gsap
    .timeline({ paused: true })
    .set(menu, { visibility: 'visible' })
    .fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.inOut' })
    .from($$('li, .mobile-meta', menu), { yPercent: 60, autoAlpha: 0, stagger: 0.06, duration: 0.6, ease: 'expo.out' }, 0.4);
  const set = (open) => {
    html.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', !open);
    lockScroll(open);
    open ? tl.timeScale(1).play() : tl.timeScale(1.7).reverse();
  };
  toggle.addEventListener('click', () => set(!html.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && html.classList.contains('menu-open') && set(false));
}

/* ---------------- Disclaimer (Bar Council) ---------------- */
function disclaimer() {
  const modal = $('[data-disclaimer]');
  let agreed = false;
  try { agreed = !!localStorage.getItem('as-disclaimer'); } catch {}
  if (!modal || agreed) return;
  modal.hidden = false;
  lockScroll(true);
  gsap.fromTo(modal, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
  gsap.from('.disclaimer-card', { y: 50, autoAlpha: 0, duration: 0.8, ease: 'expo.out', delay: 0.1 });
  gsap.from('.disclaimer-mark .mark-path', { morphSVG: SCALES, duration: 1.2, ease: 'power3.inOut', delay: 0.3 });
  const btn = $('[data-disclaimer-agree]', modal);
  btn.focus({ preventScroll: true });
  btn.addEventListener('click', () => {
    try { localStorage.setItem('as-disclaimer', '1'); } catch {}
    gsap.to(modal, { autoAlpha: 0, duration: 0.4, onComplete: () => { modal.hidden = true; lockScroll(false); } });
  });
}

/* ---------------- Hero intros ---------------- */
function heroIntro() {
  const title = $('[data-hero-title]');
  gsap.set('[data-hero-title], [data-hero-item], [data-hero-art], [data-hero-media]', { visibility: 'visible' });
  if (!title) return;
  const split = SplitText.create(title, { type: 'words,chars', mask: 'words', wordsClass: 'word' });
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from(split.chars, { yPercent: 115, duration: 1.2, stagger: 0.016 })
    .from('[data-hero-item]', { y: 30, autoAlpha: 0, duration: 1, stagger: 0.09 }, 0.35)
    .from('.eyebrow-rule', { scaleX: 0, duration: 1.2 }, 0.3);

  const art = $('[data-hero-art]');
  if (art) {
    const statue = $('[data-statue]', art);
    tl.from(statue, { yPercent: 35, autoAlpha: 0, scale: 0.9, duration: 2, ease: 'expo.out' }, 0.1)
      .from('.hero-ring', { scale: 0.4, autoAlpha: 0, rotate: -90, duration: 2, ease: 'expo.out' }, 0.2)
      .from('.hero-ring .ring-line', { drawSVG: '0%', duration: 2, ease: 'power2.inOut', stagger: 0.2 }, 0.3)
      .from('.hero-pills li', { x: -40, autoAlpha: 0, duration: 1, stagger: 0.14, ease: 'back.out(1.6)' }, 1.1)
      .from('.hero-glow', { scale: 0.3, autoAlpha: 0, duration: 2.4 }, 0);
    gsap.to('.hero-ring svg', { rotate: 360, duration: 60, repeat: -1, ease: 'none' });
    gsap.to(statue, { y: -14, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    $$('.hero-pills li').forEach((li, i) => gsap.to(li, { y: i % 2 ? 8 : -8, duration: 2.6 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    if (finePointer) {
      // Layers drift against the pointer for depth (on wrappers, so they don't fight the float tweens).
      const layers = [
        ['.hero-art', 18], ['.hero-ring', -14], ['.hero-glow', -30], ['.hero-watermark', 12],
      ].map(([el, d]) => ({ x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }), d }));
      $('[data-hero]').addEventListener('mousemove', (e) => {
        const nx = e.clientX / innerWidth - 0.5;
        const ny = e.clientY / innerHeight - 0.5;
        layers.forEach((l) => { l.x(nx * l.d); l.y(ny * l.d * 0.6); });
      });
    }
    const hero = { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to(statue, { scale: 1.08, ease: 'none', scrollTrigger: hero });
    gsap.to('.hero-copy', { yPercent: 22, autoAlpha: 0, ease: 'none', scrollTrigger: hero });
    gsap.fromTo('[data-draw]', { drawSVG: '0%' }, { drawSVG: '100%', duration: 3.6, ease: 'power2.inOut', delay: 0.3 });
  }

  const media = $('[data-hero-media]');
  if (media) {
    tl.from(media, { clipPath: 'inset(0 0 100% 0)', duration: 1.5, ease: 'expo.inOut' }, 0.1)
      .from($('img', media), { scale: 1.35, duration: 2 }, 0.1)
      .from($('.frame-line', media), { scale: 1.1, autoAlpha: 0, duration: 1.2 }, 1);
    gsap.to($('img', media), { yPercent: 8, ease: 'none', scrollTrigger: { trigger: media, start: 'top 30%', end: 'bottom top', scrub: true } });
  }
  const wm = $('.page-hero-watermark path');
  if (wm) gsap.fromTo(wm, { drawSVG: '0%' }, { drawSVG: '100%', duration: 3, ease: 'power2.inOut', delay: 0.3 });
}

/* ---------------- Scroll choreography ---------------- */
function headings() {
  $$('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, { yPercent: 110, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
    });
  });
}

function reveals() {
  gsap.set('[data-reveal]', { y: 40, autoAlpha: 0 });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.09, ease: 'power3.out', overwrite: true }),
  });
  // Safety net for jumps (reload mid-page, anchor links): reveal anything already scrolled past.
  const sweep = () => {
    const late = $$('[data-reveal]').filter((el) => !el.dataset.shown && el.getBoundingClientRect().top < innerHeight * 0.95);
    late.forEach((el) => (el.dataset.shown = '1'));
    if (late.length) gsap.to(late, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.06, ease: 'power3.out', overwrite: true });
  };
  ScrollTrigger.addEventListener('scrollEnd', sweep);
  ScrollTrigger.addEventListener('refresh', sweep);

  $$('.eyebrow[data-reveal] .eyebrow-rule').forEach((r) =>
    gsap.from(r, { scaleX: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 90%', once: true } })
  );

  $$('[data-img-reveal]').forEach((wrap) => {
    const im = $('img', wrap);
    gsap
      .timeline({ scrollTrigger: { trigger: wrap, start: 'top 85%', once: true } })
      .from(wrap, { clipPath: 'inset(0 0 100% 0)', duration: 1.5, ease: 'expo.inOut' })
      .from(im, { scale: 1.3, duration: 2, ease: 'expo.out' }, 0.1);
    gsap.fromTo(im, { yPercent: -6 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Words light up as the reader scrolls through them.
  $$('[data-words]').forEach((el) => {
    el.innerHTML = el.textContent.split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
    gsap.to($$('.w', el), { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    const plain = el.dataset.plain !== undefined;
    const obj = { v: plain ? end - 40 : 0 };
    el.textContent = obj.v;
    gsap.to(obj, { v: end, duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true }, onUpdate: () => (el.textContent = Math.round(obj.v)) });
  });

  $$('.quote-bg').forEach((im) =>
    gsap.fromTo(im, { yPercent: -8, scale: 1.1 }, { yPercent: 8, scale: 1, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
  );

  const line = $('[data-process-line]');
  if (line) gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '[data-process]', start: 'top 80%', end: 'bottom 55%', scrub: true } });

  $$('[data-icon-draw] svg').forEach((svg) =>
    gsap.from($$('path', svg), { drawSVG: '0%', duration: 1.6, ease: 'power2.inOut', stagger: 0.15, scrollTrigger: { trigger: svg, start: 'top 88%', once: true } })
  );

  // CTA: the chambers mark morphs into the scales as it scrolls through.
  $$('[data-cta]').forEach((sec) => {
    const p = $('.cta-morph .mark-path', sec);
    gsap
      .timeline({ scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 1 } })
      .fromTo($('.cta-mark', sec), { rotate: -12, yPercent: -40 }, { rotate: 12, yPercent: -60, ease: 'none', duration: 1 }, 0)
      .to(p, { morphSVG: SCALES, ease: 'power1.inOut', duration: 0.45 }, 0.1)
      .to(p, { morphSVG: TEMPLE, ease: 'power1.inOut', duration: 0.45 }, 0.55);
  });

  // Footer values light up one after another.
  const fw = $$('.footer-word span');
  if (fw.length) gsap.from(fw, { yPercent: 60, autoAlpha: 0, stagger: 0.15, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.footer-word', start: 'top 95%', once: true } });
}

function marquee() {
  const tracks = $$('[data-marquee]');
  if (!tracks.length) return;
  const loops = tracks.map((t) => {
    const rev = t.dataset.reverse !== undefined;
    return gsap.fromTo(t, { xPercent: rev ? -50 : 0 }, { xPercent: rev ? 0 : -50, duration: 50, ease: 'none', repeat: -1 });
  });
  gsap.to($$('.marquee-mark .mark-path'), { morphSVG: SCALES, duration: 1.4, ease: 'power2.inOut', repeat: -1, yoyo: true, repeatDelay: 1.6 });
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const dir = self.direction;
      const boost = gsap.utils.clamp(1, 5, Math.abs(self.getVelocity()) / 300);
      loops.forEach((tw) => {
        gsap.to(tw, { timeScale: dir * boost, duration: 0.2, overwrite: true });
        gsap.to(tw, { timeScale: dir, duration: 1.2, delay: 0.2 });
      });
    },
  });
}

// Gold dust drifting through the light of the hero.
function dust() {
  $$('[data-dust]').forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let w, h, parts;
    const size = () => {
      w = canvas.width = canvas.offsetWidth * dpr;
      h = canvas.height = canvas.offsetHeight * dpr;
      const n = Math.round(Math.min(70, (w * h) / (dpr * dpr * 16000)));
      parts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.6 + 0.4) * dpr, v: (Math.random() * 0.25 + 0.06) * dpr, s: Math.random() * Math.PI * 2, a: Math.random() * 0.5 + 0.15 }));
    };
    size();
    addEventListener('resize', size);
    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
    gsap.ticker.add((t) => {
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#d8c08e';
      for (const p of parts) {
        p.y -= p.v;
        p.x += Math.sin(t * 0.6 + p.s) * 0.25 * dpr;
        if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
        ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(t * 1.5 + p.s));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  });
}

function practiceGrid() {
  const grid = $('[data-pgrid]');
  if (!grid) return;
  const cards = $$('.pg-card', grid);
  gsap.from(cards, {
    rotateX: -35, y: 90, autoAlpha: 0, transformOrigin: '50% 0%', duration: 1.3, ease: 'expo.out', stagger: 0.1,
    scrollTrigger: { trigger: grid, start: 'top 82%', once: true },
  });
  gsap.from($$('.pg-no', grid), { yPercent: 60, autoAlpha: 0, duration: 1.2, stagger: 0.1, delay: 0.2, ease: 'expo.out', scrollTrigger: { trigger: grid, start: 'top 82%', once: true } });
  gsap.fromTo('.section-watermark', { rotate: -10 }, { rotate: 10, ease: 'none', scrollTrigger: { trigger: '.practice-grid-section', start: 'top bottom', end: 'bottom top', scrub: true } });
}

function introBadge() {
  const b = $('[data-badge]');
  if (!b) return;
  gsap.from(b, { x: -60, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 95%', once: true } });
  gsap.from($('.mark-path', b), { morphSVG: SCALES, duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: b, start: 'top 95%', once: true } });
}

function practicePreview() {
  const rows = $$('[data-practice-rows] .practice-row');
  const box = $('[data-hover-preview]');
  if (!rows.length || !box) return;
  gsap.from(rows, { y: 50, autoAlpha: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '[data-practice-rows]', start: 'top 85%', once: true } });
  if (!finePointer || reduced) return box.remove();
  const imgs = $$('img', box);
  const xTo = gsap.quickTo(box, 'x', { duration: 0.7, ease: 'power3' });
  const yTo = gsap.quickTo(box, 'y', { duration: 0.7, ease: 'power3' });
  const rTo = gsap.quickTo(box, 'rotate', { duration: 0.9, ease: 'power3' });
  let lastX = 0;
  gsap.set(box, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });
  window.addEventListener('mousemove', (e) => {
    xTo(e.clientX + 200);
    yTo(e.clientY);
    rTo(gsap.utils.clamp(-10, 10, (e.clientX - lastX) * 0.6));
    lastX = e.clientX;
  }, { passive: true });
  rows.forEach((row) => {
    row.addEventListener('mouseenter', () => {
      gsap.to(box, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'expo.out' });
      imgs.forEach((im) => {
        const on = im.dataset.name === row.dataset.image;
        if (on) gsap.fromTo(im, { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out', zIndex: 2 });
        else gsap.to(im, { opacity: 0, duration: 0.4, zIndex: 1 });
      });
    });
    row.addEventListener('mouseleave', () => gsap.to(box, { autoAlpha: 0, scale: 0.6, duration: 0.4 }));
  });
}

function counselStack() {
  $$('[data-counsel]').forEach((sec) => {
    const cards = $$('[data-stack]', sec);
    cards.forEach((card, i) => {
      gsap.from(card, { y: 80, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 92%', once: true } });
      gsap.from($('.cc-mark', card), { rotate: -25, scale: 0.6, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 30%', scrub: true } });
      const next = cards[i + 1];
      if (!next || !matchMedia('(min-width: 901px)').matches) return;
      gsap.to(card, { scale: 0.93, ease: 'none', scrollTrigger: { trigger: next, start: 'top 80%', end: 'top 25%', scrub: true } });
    });
  });
}

function gallery() {
  const sec = $('[data-gallery]');
  const track = $('[data-gallery-track]');
  if (!sec || !track) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const dist = () => track.scrollWidth - window.innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: '.gallery-pin', scrub: 0.8, invalidateOnRefresh: true },
    });
    gsap.fromTo('[data-gallery-bar]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), scrub: true } });
    // Photos rise in as the section arrives, then drift with a light parallax while the track moves.
    const items = $$('.gallery-item', track);
    gsap.from(items, { y: 80, autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: sec, start: 'top 75%', once: true } });
    items.forEach((item, i) => {
      gsap.fromTo($('img', item), { yPercent: i % 2 ? 3 : -3 }, { yPercent: i % 2 ? -3 : 3, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), scrub: true } });
    });
  });
}

function toc() {
  const links = $$('[data-toc] a');
  links.forEach((a) => {
    const sec = $(a.getAttribute('href'));
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 35%',
      endTrigger: sec.nextElementSibling ? null : sec,
      end: 'bottom 35%',
      onToggle: (self) => self.isActive && links.forEach((l) => l.classList.toggle('is-active', l === a)),
    });
  });
}

/* ---------------- Interactions ---------------- */
function accordions() {
  $$('[data-accordion]').forEach((acc) => {
    const items = $$('.acc-item', acc);
    const close = (o) => {
      o.classList.remove('is-open');
      $('.acc-head', o).setAttribute('aria-expanded', 'false');
      gsap.to($('.acc-body', o), { height: 0, duration: 0.55, ease: 'power3.inOut' });
    };
    items.forEach((item) => {
      $('.acc-head', item).addEventListener('click', () => {
        const open = !item.classList.contains('is-open');
        items.forEach((o) => o !== item && o.classList.contains('is-open') && close(o));
        if (!open) return close(item);
        item.classList.add('is-open');
        $('.acc-head', item).setAttribute('aria-expanded', 'true');
        gsap.to($('.acc-body', item), { height: 'auto', duration: 0.65, ease: 'power3.inOut', onComplete: () => ScrollTrigger.refresh() });
        gsap.from($('.acc-inner', item).children, { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.08, delay: 0.15, ease: 'power3.out' });
      });
    });
  });
}

function magnetic() {
  if (!finePointer || reduced) return;
  $$('.magnetic').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.28);
      yTo((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
}

function tilt() {
  if (!finePointer || reduced) return;
  $$('[data-tilt]').forEach((el) => {
    gsap.set(el, { transformPerspective: 1000 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      ry((px - 0.5) * 8);
      rx((0.5 - py) * 8);
      el.style.setProperty('--mx', px * 100 + '%');
      el.style.setProperty('--my', py * 100 + '%');
    });
    el.addEventListener('mouseleave', () => { rx(0); ry(0); });
  });
}

function cursor() {
  const c = $('[data-cursor]');
  if (!c) return;
  if (!finePointer || reduced) return c.remove();
  html.classList.add('has-cursor');
  gsap.set(c, { autoAlpha: 0 });
  const xTo = gsap.quickTo(c, 'x', { duration: 0.15, ease: 'power3' });
  const yTo = gsap.quickTo(c, 'y', { duration: 0.15, ease: 'power3' });
  let shown = false;
  window.addEventListener('mousemove', (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
    if (!shown) { shown = true; gsap.to(c, { autoAlpha: 1, duration: 0.3 }); }
  }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    const view = e.target.closest('.practice-row, .feature-insight, .gallery-item, .pcard-media, .blog-card, .blog-pop-link');
    const link = !view && e.target.closest('a, button, label, [data-tilt]');
    c.classList.toggle('is-view', !!view);
    c.classList.toggle('is-link', !!link);
  });
  document.documentElement.addEventListener('mouseleave', () => gsap.to(c, { autoAlpha: 0 }));
  document.documentElement.addEventListener('mouseenter', () => gsap.to(c, { autoAlpha: 1 }));
}

// The site has no server: requests are composed into an email or WhatsApp message the visitor sends.
function forms() {
  $$('[data-enquiry]').forEach((form) => {
    const status = $('[data-form-status]', form);
    let via = 'email';
    $$('[data-send]', form).forEach((b) => b.addEventListener('click', () => (via = b.dataset.send)));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        status.textContent = 'Please add your name and phone number.';
        gsap.fromTo(form, { x: -10 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
        return;
      }
      const d = Object.fromEntries(new FormData(form));
      const lines = [
        'Consultation request',
        `Name: ${d.name}`,
        `Phone: ${d.phone}`,
        d.email && `Email: ${d.email}`,
        d.area && `Practice area: ${d.area}`,
        `Preferred mode: ${d.mode}`,
        d.message && `\nMatter: ${d.message}`,
      ].filter(Boolean);
      const text = lines.join('\n');
      if (via === 'whatsapp') {
        window.open(`${site.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
        status.textContent = 'WhatsApp has opened with your request. Press send there to deliver it.';
      } else {
        location.href = `mailto:${site.email}?subject=${encodeURIComponent('Consultation request: ' + (d.area || d.name))}&body=${encodeURIComponent(text)}`;
        status.textContent = 'Your email app has opened with the request. Press send there to deliver it.';
      }
      gsap.from(status, { y: 10, autoAlpha: 0, duration: 0.5 });
    });
  });
}

/* ---------------- Blogs: Instagram rail (auto-moving, right to left) ---------------- */
// Each card shows a fixed window of Instagram's caption-free embed (header + image),
// scaled to the card's width, so every card is the same size.
const EMBED_W = 326;
const fitEmbeds = () => $$('.blog-embed').forEach((el) => el.style.setProperty('--s', el.clientWidth / EMBED_W));

function blogs() {
  const rail = $('[data-blog-rail]');
  if (!rail) return;
  const track = $('[data-blog-track]', rail);
  const cards = $$('[data-blog-card]', track);
  const cur = $('[data-blog-current]');
  const total = $('[data-blog-total]');
  const bar = $('[data-blog-bar]');
  const pad = (n) => String(n).padStart(2, '0');
  const SPEED = -50; // px per second; negative = cards travel from right to left.
  fitEmbeds();
  let railW = rail.clientWidth;
  new ResizeObserver(() => {
    if (rail.clientWidth === railW) return;
    railW = rail.clientWidth;
    fitEmbeds();
    layout();
  }).observe(rail);

  // The row loops endlessly: when the visible cards are wider than the screen, one copy of
  // them follows the originals, and the track's offset wraps within one set's width.
  let shown = cards;
  let setW = 0;
  let step = 0;
  let loop = false;
  let x = 0;
  let mid = 0; // index (within the visible set) of the card nearest the middle of the screen
  // Offset that puts card i exactly in the middle of the rail.
  const centreX = (i) => rail.clientWidth / 2 - (step - parseFloat(getComputedStyle(shown[0]).marginRight)) / 2 - i * step;
  const wrapX = (v) => (loop ? gsap.utils.wrap(-setW, 0, v) : gsap.utils.clamp(Math.min(0, rail.clientWidth - setW), 0, v));
  const render = () => {
    x = wrapX(x);
    gsap.set(track, { x });
    const n = shown.length;
    if (!n || !step) return;
    // The counter names the card in the middle of the screen.
    mid = loop ? gsap.utils.wrap(0, n, Math.round((centreX(0) - x) / step)) : gsap.utils.clamp(0, n - 1, Math.round((centreX(0) - x) / step));
    cur.textContent = pad(mid + 1);
    total.textContent = pad(n);
    // The bar follows the counter: how far through the set the middle card is.
    bar.style.transform = `scaleX(${(mid + 1) / n})`;
  };
  function layout() {
    $$('.is-clone', track).forEach((c) => c.remove());
    if (!shown.length) return;
    step = shown[0].offsetWidth + parseFloat(getComputedStyle(shown[0]).marginRight);
    setW = step * shown.length;
    loop = setW > rail.clientWidth;
    rail.closest('[data-blogs]').classList.toggle('is-static', !loop);
    if (loop) {
      shown.forEach((c) => {
        const k = c.cloneNode(true);
        k.classList.add('is-clone');
        k.setAttribute('aria-hidden', 'true');
        k.removeAttribute('tabindex');
        k.addEventListener('click', () => !dragged && open(c, k));
        track.appendChild(k);
      });
      fitEmbeds();
    }
    // Keep the same card in the middle (card 1 on first load and after a filter).
    x = loop ? centreX(mid) : 0;
    render();
  }

  // Auto movement: paused while hovered, focused, dragged, popped open, off screen or with reduced motion.
  const hold = new Set();
  const pause = (why, on) => (on ? hold.add(why) : hold.delete(why));
  if (reduced) hold.add('reduced');
  new IntersectionObserver(([e]) => pause('offscreen', !e.isIntersecting)).observe(rail);
  if (finePointer) {
    rail.addEventListener('mouseenter', () => pause('hover', true));
    rail.addEventListener('mouseleave', () => pause('hover', false));
  }
  rail.addEventListener('focusin', () => pause('focus', true));
  rail.addEventListener('focusout', () => pause('focus', false));
  let nudge = null;
  gsap.ticker.add((t, dt) => {
    if (!loop || hold.size || nudge || document.hidden) return;
    x += (SPEED * Math.min(dt, 64)) / 1000;
    render();
  });

  // Arrows move the row one card; the timer resumes afterwards.
  const go = (dir) => {
    if (!step) return;
    const o = { v: x };
    // Snap so the next (or previous) card lands exactly in the middle.
    const target = centreX(0) - (Math.round((centreX(0) - x) / step) + dir) * step;
    nudge?.kill();
    nudge = gsap.to(o, { v: target, duration: reduced ? 0 : 0.7, ease: 'power3.inOut', onUpdate: () => { x = o.v; render(); }, onComplete: () => (nudge = null) });
  };
  $('[data-blog-prev]').addEventListener('click', () => go(-1));
  $('[data-blog-next]').addEventListener('click', () => go(1));

  // Drag (mouse, pen or touch) and sideways trackpad swipes.
  let down = null;
  let dragged = false;
  rail.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    down = { x: e.clientX, start: x, id: e.pointerId };
    dragged = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x;
    if (!dragged && Math.abs(dx) > 6) { dragged = true; pause('drag', true); rail.classList.add('is-dragging'); nudge?.kill(); nudge = null; }
    if (dragged) { x = down.start + dx; render(); }
  });
  const up = () => {
    if (!down) return;
    down = null;
    rail.classList.remove('is-dragging');
    pause('drag', false);
    setTimeout(() => (dragged = false), 0);
  };
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  rail.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    x -= e.deltaX;
    render();
  }, { passive: false });

  // Pop to the front: click (or Enter) brings a card forward; clicking the popped card opens Instagram.
  const pop = $('[data-blog-pop]');
  const popCard = $('[data-blog-pop-card]', pop);
  const frame = $('[data-blog-pop-frame]', pop);
  const link = $('[data-blog-pop-link]', pop);
  let from = null;
  let fromEl = null;
  function open(card, el = card) {
    from = card;
    fromEl = el;
    pause('pop', true);
    $('[data-blog-pop-n]', pop).textContent = $('.blog-n', card).textContent;
    $('[data-blog-pop-kind]', pop).textContent = $('.blog-kind', card).textContent;
    link.href = card.dataset.url;
    frame.src = card.dataset.embed;
    pop.hidden = false;
    lockScroll(true);
    const s = $('.blog-embed', popCard);
    s.style.setProperty('--s', s.clientWidth / EMBED_W);
    el.classList.add('is-source');
    if (reduced) return link.focus();
    const a = el.getBoundingClientRect();
    const b = popCard.getBoundingClientRect();
    gsap.timeline({ onComplete: () => link.focus() })
      .fromTo('.blog-pop-shade', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 0)
      .fromTo(popCard,
        { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.width / b.width },
        { x: 0, y: 0, scale: 1, duration: 0.75, ease: 'back.out(1.25)' }, 0)
      .fromTo('.blog-pop-close', { autoAlpha: 0, rotate: -90 }, { autoAlpha: 1, rotate: 0, duration: 0.5 }, 0.3)
      .fromTo('.blog-pop-cta', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.45);
  }
  const close = () => {
    if (pop.hidden) return;
    const el = fromEl;
    const done = () => {
      pop.hidden = true;
      frame.removeAttribute('src');
      el.classList.remove('is-source');
      gsap.set([popCard, '.blog-pop-shade'], { clearProps: 'all' });
      lockScroll(false);
      pause('pop', false);
      (el.isConnected && !el.classList.contains('is-clone') ? el : from).focus({ preventScroll: true });
    };
    if (reduced) return done();
    const a = el.getBoundingClientRect();
    const b = popCard.getBoundingClientRect();
    gsap.timeline({ onComplete: done })
      .to('.blog-pop-close', { autoAlpha: 0, duration: 0.2 }, 0)
      .to(popCard, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.width / b.width, duration: 0.5, ease: 'power3.inOut' }, 0)
      .to('.blog-pop-shade', { autoAlpha: 0, duration: 0.4 }, 0.1);
  };
  cards.forEach((card) => {
    card.addEventListener('click', () => !dragged && open(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card); }
    });
  });
  $$('[data-blog-close]', pop).forEach((el) => el.addEventListener('click', close));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && close());
  link.addEventListener('click', () => setTimeout(close, 300));

  // Filter chips: the row fades out, then the chosen cards slide back in from the right.
  $$('[data-blog-filter]').forEach((chip) =>
    chip.addEventListener('click', () => {
      if (chip.classList.contains('is-on')) return;
      $$('[data-blog-filter]').forEach((c) => { c.classList.toggle('is-on', c === chip); c.setAttribute('aria-pressed', c === chip); });
      const k = chip.dataset.blogFilter;
      const apply = () => {
        cards.forEach((c) => (c.style.display = k === 'all' || c.dataset.kind === k ? '' : 'none'));
        shown = cards.filter((c) => c.style.display !== 'none');
        mid = 0;
        layout();
        if (!reduced) gsap.fromTo($$('[data-blog-card]', track), { xPercent: 30, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.8, stagger: 0.04, ease: 'expo.out', clearProps: 'transform' });
      };
      if (reduced) return apply();
      gsap.to($$('[data-blog-card]', track), { autoAlpha: 0, duration: 0.3, ease: 'power2.in', onComplete: apply });
    })
  );

  layout();
  // Entrance: cards slide in from the right, in the direction the row travels.
  if (!reduced) {
    const all = $$('[data-blog-card]', track);
    gsap.set(all, { xPercent: 40, autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: rail,
      start: 'top 88%',
      once: true,
      onEnter: () => gsap.to($$('[data-blog-card]', track), { xPercent: 0, autoAlpha: 1, duration: 1.1, stagger: 0.06, ease: 'expo.out', clearProps: 'transform' }),
    });
  }
}

/* ---------------- Boot ---------------- */
async function boot() {
  splitWordmarks();
  bindLogoMorph();
  bindPageLeave();
  bindHeader();
  accordions();
  forms();
  cursor();
  magnetic();
  tilt();
  blogs();

  if (reduced) {
    $$('[data-loader]').forEach((l) => l.remove());
    html.classList.remove('first-visit', 'transitioning');
    gsap.set('[data-hero-title], [data-hero-item], [data-hero-art], [data-hero-media]', { visibility: 'visible' });
    disclaimer();
    return;
  }

  await document.fonts.ready;
  // The gallery pin goes first so every later trigger accounts for its pin spacing.
  gallery();
  headings();
  reveals();
  marquee();
  dust();
  practiceGrid();
  introBadge();
  practicePreview();
  counselStack();
  toc();

  await Promise.all([runLoader(), curtainIn()]);
  gsap.from('.site-header .ch', { yPercent: 100, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.03 });
  gsap.from('.site-header .mark-path', { morphSVG: SCALES, duration: 1.2, ease: 'power3.inOut' });
  heroIntro();
  disclaimer();
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
}

boot();
