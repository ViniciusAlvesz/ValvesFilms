import '@fontsource/anton/400.css';
import '@fontsource-variable/inter-tight/index.css';
import '@fontsource/jetbrains-mono/400.css';
import 'lenis/dist/lenis.css';
import './styles.css';

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loadContent } from './content.js';
import { render } from './render.js';
import { initPlayer } from './player.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const FPS = 24;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Converte segundos em timecode HH:MM:SS:FF. */
const timecode = (sec) => {
  const f = Math.floor(sec * FPS);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(f / (FPS * 3600)))}:${p(Math.floor(f / (FPS * 60)) % 60)}:${p(Math.floor(f / FPS) % 60)}:${p(f % FPS)}`;
};

/* ---------------------------------------------------------------- Lenis */
let lenis = null;
function initLenis() {
  if (reduced) return;
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, anchors: { offset: 0 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
export const scrollLock = (on) => (on ? lenis?.stop() : lenis?.start());

/* ---------------------------------------------------------------- Loader */
function runLoader() {
  const tc = $('[data-loader-tc]');
  const bar = $('.loader__bar span');
  const state = { t: 0 };
  const tl = gsap.timeline();
  if (reduced) {
    tl.set('.loader', { autoAlpha: 0 });
    return tl;
  }
  tl.to(state, {
    t: 2.5, // 2.5s de "timecode" exibidos em ~1.4s reais
    duration: 1.4,
    ease: 'power2.inOut',
    onUpdate: () => {
      tc.textContent = timecode(state.t);
      bar.style.transform = `scaleX(${state.t / 2.5})`;
    },
  })
    .to('.loader > *', { autoAlpha: 0, duration: 0.25 })
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '-=0.05');
  return tl;
}

/* ---------------------------------------------------------------- Hero */
function heroIntro(tl) {
  if (reduced) return;
  tl.from('.hero__video', { scale: 1.25, duration: 1.8, ease: 'expo.out' }, '-=0.7')
    .from('.hero__title .char', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.045 }, '<0.1')
    .from('.hero__kicker, .hero__lines li span, .hero__subtitle, .btn--play, .hero__scroll', {
      y: 24, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06,
    }, '<0.35')
    // clearProps: o header usa transform via CSS para esconder/mostrar no scroll.
    .from('.header', { y: -24, autoAlpha: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all' }, '<');
}

function heroScroll() {
  // O vídeo "vira um frame": encolhe com clip-path enquanto o título sobe.
  gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  })
    .to('.hero__media', { clipPath: 'inset(8% 6% 22% 6% round 20px)', ease: 'none' }, 0)
    .to('.hero__video', { scale: 1.15, ease: 'none' }, 0)
    .to('.hero__title', { yPercent: -35, ease: 'none' }, 0)
    .to('.hero__inner', { autoAlpha: 0, ease: 'power1.in' }, 0);
}

/* ---------------------------------------------------------------- Marquees */
function marquees() {
  $$('.marquee__track').forEach((track, i) => {
    const dir = i % 2 ? 1 : -1;
    const tween = gsap.fromTo(track, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 28, ease: 'none', repeat: -1 });
    if (reduced) return tween.pause();
    // Acelera com a velocidade do scroll.
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = Math.min(Math.abs(self.getVelocity()) / 300, 6);
        gsap.to(tween, { timeScale: 1 + v, duration: 0.2, overwrite: true });
        gsap.to(tween, { timeScale: 1, duration: 1.2, delay: 0.2 });
      },
    });
  });
}

/* ---------------------------------------------------------------- Destaques */
function featured() {
  const track = $('[data-featured-track]');
  const cards = $$('.card', track);
  const current = $('[data-featured-current]');
  const progress = $('[data-featured-progress]');
  const pad = (n) => String(n).padStart(2, '0');

  // Toca o preview de cada card só quando ele está visível.
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        const v = $('video', target);
        if (isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          v.play().catch(() => {});
        } else v.pause();
      }),
    { threshold: 0.35 }
  );
  cards.forEach((c) => io.observe(c));

  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const distance = () => track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft);
    gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.featured',
        pin: '.featured__pin',
        start: 'top top',
        end: () => `+=${distance()}`,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progress.style.transform = `scaleX(${self.progress})`;
          current.textContent = pad(Math.min(cards.length, Math.floor(self.progress * cards.length) + 1));
        },
      },
    });
    // Leve parallax interno nos vídeos.
    cards.forEach((card) =>
      gsap.fromTo($('video', card), { xPercent: -6 }, {
        xPercent: 6, ease: 'none',
        scrollTrigger: { trigger: '.featured', start: 'top top', end: () => `+=${distance()}`, scrub: true },
      })
    );
  });
  mm.add('(max-width: 899px)', () => {
    const onScroll = () => {
      const p = track.scrollLeft / (track.scrollWidth - track.clientWidth || 1);
      progress.style.transform = `scaleX(${p})`;
      current.textContent = pad(Math.round(p * (cards.length - 1)) + 1);
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  });
}

/* ---------------------------------------------------------------- Índice + filtros */
function indexList() {
  const rows = $$('.row');
  const filters = $$('.filter');

  filters.forEach((btn) =>
    btn.addEventListener('click', () => {
      const id = btn.dataset.filter;
      filters.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', b === btn);
      });
      const show = rows.filter((r) => id === 'all' || r.dataset.category === id);
      const hide = rows.filter((r) => !show.includes(r));
      gsap.to(hide, { autoAlpha: 0, height: 0, paddingTop: 0, paddingBottom: 0, duration: 0.45, ease: 'power3.inOut' });
      gsap.to(show, { autoAlpha: 1, height: 'auto', paddingTop: '', paddingBottom: '', duration: 0.45, ease: 'power3.inOut', clearProps: 'height,paddingTop,paddingBottom', onComplete: () => ScrollTrigger.refresh() });
    })
  );

  if (!reduced) {
    gsap.from(rows, {
      yPercent: 60, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06,
      scrollTrigger: { trigger: '.index__list', start: 'top 80%' },
    });
  }

  // Preview que segue o cursor (só em mouse).
  if (!finePointer) return;
  const box = $('.index__preview');
  const video = $('[data-index-preview]');
  const xTo = gsap.quickTo(box, 'x', { duration: 0.6, ease: 'power3' });
  const yTo = gsap.quickTo(box, 'y', { duration: 0.6, ease: 'power3' });
  const list = $('.index__list');
  list.addEventListener('mousemove', (e) => { xTo(e.clientX); yTo(e.clientY); });
  rows.forEach((row) =>
    row.addEventListener('mouseenter', () => {
      if (!video.src.endsWith(row.dataset.preview)) {
        video.src = row.dataset.preview;
      }
      video.play().catch(() => {});
    })
  );
  list.addEventListener('mouseenter', () => gsap.to(box, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'power3.out' }));
  list.addEventListener('mouseleave', () => {
    gsap.to(box, { autoAlpha: 0, scale: 0.6, duration: 0.35, ease: 'power3.in' });
    video.pause();
  });
}

/* ---------------------------------------------------------------- Antes/depois */
function compare() {
  const el = $('[data-compare]');
  const range = $('.compare__range', el);
  const set = (v) => el.style.setProperty('--pos', `${v}%`);
  range.addEventListener('input', () => set(range.value));
  set(range.value);
  if (reduced) return;
  // Pequena "dica" de interação quando entra na tela.
  const s = { v: 50 };
  gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 65%', once: true } })
    .to(s, { v: 28, duration: 0.7, ease: 'power2.inOut', onUpdate: () => set((range.value = s.v)) })
    .to(s, { v: 50, duration: 0.9, ease: 'power3.inOut', onUpdate: () => set((range.value = s.v)) });
  gsap.from(el, { clipPath: 'inset(12% 12% 12% 12% round 24px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
}

/* ---------------------------------------------------------------- Sobre */
function about() {
  const words = $$('.about__statement .word');
  if (!reduced) {
    gsap.fromTo(words, { opacity: 0.12 }, {
      opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: '.about__statement', start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
  }
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    const suffix = el.dataset.suffix;
    const o = { v: reduced ? end : 0 };
    const paint = () => (el.textContent = Math.round(o.v) + suffix);
    paint();
    if (reduced) return;
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: paint, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
}

/* ---------------------------------------------------------------- Reveals genéricos */
function reveals() {
  if (reduced) return;
  $$('.section-head').forEach((h) =>
    gsap.from(h.children, { yPercent: 100, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 85%' } })
  );
  gsap.from('.service', { y: 60, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.services__list', start: 'top 80%' } });
  gsap.from('.contact__headline .line > span', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.contact', start: 'top 65%' } });
  gsap.from('.contact__kicker, .contact__actions > *', { y: 30, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.contact', start: 'top 55%' } });
}

/* ---------------------------------------------------------------- Cursor + magnético */
function cursor() {
  if (!finePointer) return;
  const el = $('.cursor');
  const label = $('.cursor__label');
  const xTo = gsap.quickTo(el, 'x', { duration: 0.25, ease: 'power3' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power3' });
  addEventListener('mousemove', (e) => { xTo(e.clientX); yTo(e.clientY); });
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('[data-cursor]');
    el.classList.toggle('is-label', !!t);
    if (t) label.textContent = t.dataset.cursor;
    el.classList.toggle('is-link', !t && !!e.target.closest('a, button'));
  });
  document.documentElement.classList.add('has-cursor');

  $$('[data-magnetic]').forEach((btn) => {
    const x = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    const y = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.35);
      y((e.clientY - r.top - r.height / 2) * 0.35);
    });
    btn.addEventListener('mouseleave', () => { x(0); y(0); });
  });
}

/* ---------------------------------------------------------------- Timecode do scroll + relógio */
function chrome(site) {
  const tc = $('[data-scroll-tc]');
  // A página inteira "dura" 3 minutos de timeline.
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => (tc.textContent = timecode(self.progress * 180)),
  });
  const clock = $('[data-clock]');
  const fmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: site.timezone });
  const tick = () => (clock.textContent = `${fmt.format(new Date())} local`);
  tick();
  setInterval(tick, 30_000);

  // Header some ao descer, volta ao subir.
  let last = 0;
  ScrollTrigger.create({
    onUpdate: (self) => {
      const y = self.scroll();
      document.body.classList.toggle('header-hidden', y > last && y > 200);
      document.body.classList.toggle('scrolled', y > 40);
      last = y;
    },
  });
}

/* ---------------------------------------------------------------- Boot */
async function boot() {
  history.scrollRestoration = 'manual';
  const content = await loadContent();
  render(content);
  initLenis();
  initPlayer(content, { lock: scrollLock });

  const tl = runLoader();
  tl.add(() => document.body.classList.remove('is-loading'), '-=0.8');
  heroIntro(tl);

  heroScroll();
  marquees();
  featured();
  indexList();
  compare();
  about();
  reveals();
  cursor();
  chrome(content.site);

  await document.fonts.ready;
  ScrollTrigger.refresh();
}

boot().catch((err) => {
  console.error(err);
  document.body.classList.remove('is-loading');
  $('.loader')?.remove();
});
