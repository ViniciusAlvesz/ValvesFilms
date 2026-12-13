const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = (n) => String(n).padStart(2, '0');

/** Quebra texto em <span class="char"> para animar letra a letra. */
const splitChars = (text) =>
  [...text].map((ch) => `<span class="char">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
/** Quebra texto em palavras para o reveal com scrub. */
const splitWords = (text) => text.split(/\s+/).map((w) => `<span class="word">${esc(w)}</span>`).join(' ');

export function render(c) {
  const { site, hero } = c;

  $$('[data-name]').forEach((el) => (el.textContent = site.name));
  document.title = `${site.name} — ${site.role}`;

  // Hero
  $('[data-hero-kicker]').textContent = hero.kicker;
  $('[data-hero-title]').innerHTML = splitChars(hero.title);
  $('[data-hero-lines]').innerHTML = hero.lines.map((l) => `<li><span>${esc(l)}</span></li>`).join('');
  $('[data-hero-subtitle]').textContent = hero.subtitle;
  const hv = $('[data-hero-video]');
  hv.poster = hero.reel.poster;
  hv.src = hero.reel.loop;

  // Marquees (conteúdo duplicado para loop contínuo)
  const marqueeItems = (items, sep) => items.map((t) => `<span class="marquee__item">${esc(t)}</span><span class="marquee__sep">${sep}</span>`).join('');
  $('[data-marquee="services"]').innerHTML = `<div class="marquee__group">${marqueeItems(c.marquee, '✦')}</div>`.repeat(2);
  $('[data-marquee="clients"]').innerHTML = `<div class="marquee__group">${marqueeItems(c.clients, '/')}</div>`.repeat(2);

  // Destaques
  $('[data-featured-title]').textContent = c.featured.title;
  $('[data-featured-total]').textContent = pad(c.featuredProjects.length);
  $('[data-featured-track]').innerHTML = c.featuredProjects
    .map(
      (p, i) => `
      <article class="card" data-project="${esc(p.id)}" data-cursor="Play">
        <div class="card__media">
          <video muted loop playsinline preload="metadata" poster="${esc(p.thumb)}" data-src="${esc(p.preview)}"></video>
          <span class="card__tc mono">${esc(p.duration)}</span>
        </div>
        <div class="card__meta">
          <span class="card__num mono">${pad(i + 1)}</span>
          <h3 class="card__title display">${esc(p.title)}</h3>
          <span class="card__info mono">${esc(p.client)} · ${esc(c.categoryLabel(p.category))} · ${p.year}</span>
        </div>
      </article>`
    )
    .join('');

  // Filtros + índice
  $('[data-filters]').innerHTML = [{ id: 'all', label: 'Todos' }, ...c.categories]
    .map((f, i) => {
      const n = f.id === 'all' ? c.projects.length : c.projects.filter((p) => p.category === f.id).length;
      return `<button class="filter${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" data-filter="${esc(f.id)}">${esc(f.label)}<sup>${n}</sup></button>`;
    })
    .join('');
  $('[data-index-list]').innerHTML = c.projects
    .map(
      (p, i) => `
      <li class="row" data-project="${esc(p.id)}" data-category="${esc(p.category)}" data-preview="${esc(p.preview)}" data-cursor="Play">
        <span class="row__num mono">${pad(i + 1)}</span>
        <span class="row__title display">${esc(p.title)}</span>
        <span class="row__client">${esc(p.client)}</span>
        <span class="row__cat mono">${esc(c.categoryLabel(p.category))}</span>
        <span class="row__year mono">${p.year}</span>
        <img class="row__thumb" src="${esc(p.thumb)}" alt="" loading="lazy" />
      </li>`
    )
    .join('');

  // Color
  const g = c.grading;
  $('[data-grading-title]').textContent = g.title;
  $('[data-grading-caption]').textContent = g.caption;
  $('[data-compare-before]').src = g.before;
  $('[data-compare-after]').src = g.after;
  $('[data-compare-before-label]').textContent = g.beforeLabel;
  $('[data-compare-after-label]').textContent = g.afterLabel;

  // Sobre
  $('[data-about-statement]').innerHTML = splitWords(c.about.statement);
  $('[data-about-stats]').innerHTML = c.about.stats
    .map((s) => `<li><span class="stat__value display" data-count="${s.value}" data-suffix="${esc(s.suffix)}">0</span><span class="stat__label mono">${esc(s.label)}</span></li>`)
    .join('');

  // Serviços
  $('[data-services]').innerHTML = c.services
    .map((s, i) => `<li class="service"><span class="service__num mono">${pad(i + 1)}</span><h3 class="service__title display">${esc(s.title)}</h3><p class="service__text">${esc(s.text)}</p></li>`)
    .join('');

  // Contato
  $('[data-contact-kicker]').textContent = c.contact.kicker;
  $('[data-contact-headline]').innerHTML = c.contact.headline.map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join('');
  const wa = $('[data-contact-cta]');
  wa.href = `https://wa.me/${site.whatsapp}`;
  wa.target = '_blank';
  wa.rel = 'noopener';
  wa.innerHTML = `<span>${esc(c.contact.cta)}</span><span class="btn__arrow">↗</span>`;
  const mail = $('[data-contact-email]');
  mail.href = `mailto:${site.email}`;
  mail.textContent = site.email;

  // Rodapé
  $('[data-socials]').innerHTML = site.socials.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('');
  $('[data-location]').textContent = site.location;
  $('[data-year]').textContent = new Date().getFullYear();
}
