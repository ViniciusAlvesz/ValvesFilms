import { gsap } from 'gsap';

/**
 * Player em modal. Aceita `player: { type, src }` onde type é:
 *  - "mp4"     → src = URL do arquivo
 *  - "youtube" → src = ID do vídeo
 *  - "vimeo"   → src = ID do vídeo
 */
const embed = ({ type, src }) => {
  const enc = encodeURIComponent(src);
  if (type === 'youtube')
    return `<iframe src="https://www.youtube-nocookie.com/embed/${enc}?autoplay=1&rel=0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  if (type === 'vimeo')
    return `<iframe src="https://player.vimeo.com/video/${enc}?autoplay=1&dnt=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  const v = document.createElement('video');
  Object.assign(v, { src, controls: true, autoplay: true, playsInline: true });
  return v;
};

export function initPlayer(content, { lock }) {
  const modal = document.querySelector('.modal');
  const frame = modal.querySelector('[data-modal-frame]');
  const info = modal.querySelector('[data-modal-info]');
  let lastFocus = null;

  const open = (player, label) => {
    lastFocus = document.activeElement;
    const node = embed(player);
    frame.replaceChildren();
    typeof node === 'string' ? (frame.innerHTML = node) : frame.append(node);
    info.textContent = label;
    modal.hidden = false;
    lock(true);
    gsap.fromTo(modal, { clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: 0.8, ease: 'expo.inOut' });
    gsap.fromTo(frame, { scale: 0.9, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.8, delay: 0.35, ease: 'expo.out' });
    modal.querySelector('[data-modal-close]').focus();
  };

  const close = () => {
    if (modal.hidden) return;
    gsap.to(modal, {
      clipPath: 'inset(50% 0 50% 0)', duration: 0.6, ease: 'expo.inOut',
      onComplete: () => {
        modal.hidden = true;
        frame.replaceChildren();
        lock(false);
        lastFocus?.focus();
      },
    });
  };

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-play-reel]'))
      return open(content.hero.reel.player, `${content.site.name} — ${content.hero.kicker}`);
    const item = e.target.closest('[data-project]');
    if (item) {
      const p = content.byId[item.dataset.project];
      if (p) open(p.player, `${p.title} — ${p.client} · ${p.year}`);
    }
  });
  modal.querySelector('[data-modal-close]').addEventListener('click', close);
  modal.addEventListener('click', (e) => e.target === modal && close());
  addEventListener('keydown', (e) => e.key === 'Escape' && close());

  // Acessibilidade: itens clicáveis viram focáveis com Enter.
  document.querySelectorAll('[data-project]').forEach((el) => {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.addEventListener('keydown', (e) => e.key === 'Enter' && el.click());
  });
}
