import { animate, inView, stagger } from 'motion';

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function initHomeLandingMotion(): void {
  const roots = document.querySelectorAll<HTMLElement>('[data-home-journey]');
  if (!roots.length || prefersReducedMotion()) return;

  roots.forEach((root) => {
    root.classList.add('home-journey--motion');
    const lang = root.dataset.lang === 'ar' ? 'ar' : 'en';
    const rise = lang === 'ar' ? 20 : 20;
    const cardShift = lang === 'ar' ? -14 : 14;

    inView(
      root,
      () => {
        const accent = root.querySelector<HTMLElement>('[data-journey-accent]');
        const heading = root.querySelector<HTMLElement>('[data-journey-heading]');
        const body = root.querySelector<HTMLElement>('[data-journey-body]');
        const cta = root.querySelector<HTMLElement>('[data-journey-cta]');
        const motif = root.querySelector<HTMLElement>('[data-journey-motif]');
        const cards = [...root.querySelectorAll<HTMLElement>('[data-journey-card]')];

        if (accent) {
          animate(accent, { scaleX: [0, 1], opacity: [0.4, 1] }, { duration: 0.55, easing: [0.22, 1, 0.36, 1] });
        }

        if (heading) {
          animate(
            heading,
            { opacity: [0, 1], y: [rise, 0] },
            { duration: 0.65, delay: 0.08, easing: [0.22, 1, 0.36, 1] },
          );
        }

        const copyTargets = [body, cta].filter(Boolean) as HTMLElement[];
        if (copyTargets.length) {
          animate(
            copyTargets,
            { opacity: [0, 1], y: [18, 0] },
            { duration: 0.55, delay: stagger(0.12, { start: 0.22 }), easing: [0.22, 1, 0.36, 1] },
          );
        }

        if (motif) {
          animate(
            motif,
            { scaleX: [0, 1], opacity: [0, 1] },
            { duration: 0.75, delay: 0.42, easing: [0.22, 1, 0.36, 1] },
          );
        }

        if (cards.length) {
          animate(
            cards,
            { opacity: [0, 1], x: [cardShift, 0], y: [12, 0] },
            {
              duration: 0.58,
              delay: stagger(0.12, { start: 0.48 }),
              easing: [0.22, 1, 0.36, 1],
            },
          );
        }
      },
      { amount: 0.22, once: true },
    );
  });
}

if (typeof document !== 'undefined') {
  const run = () => initHomeLandingMotion();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
}