/**
 * Featured blog carousel — one timer per instance (setTimeout chain).
 * Home layout: 5s autoplay, no hover-pause, optional progress + play/pause control.
 */

const TRANSITION_MS = 550;

type SliderMode = 'home' | 'blog';

function parseMode(slider: HTMLElement): SliderMode {
  return slider.dataset.layoutVariant === 'home' ? 'home' : 'blog';
}

function shouldRunAutoplay(
  slider: HTMLElement,
  state: {
    reduced: boolean;
    userPaused: boolean;
    focusPaused: boolean;
  },
): boolean {
  if (state.reduced) return false;
  if (state.userPaused) return false;
  if (state.focusPaused) return false;
  if (document.visibilityState !== 'visible') return false;
  if (slider.dataset.autoplayEnabled === 'false') return false;
  return true;
}

function restartProgress(slider: HTMLElement, intervalMs: number, running: boolean) {
  const fill = slider.querySelector<HTMLElement>('[data-featured-progress-fill]');
  if (!fill) return;
  fill.style.animation = 'none';
  void fill.offsetHeight;
  if (running) {
    fill.style.animation = `featured-autoplay-progress ${intervalMs}ms linear forwards`;
  }
}

function pauseProgress(slider: HTMLElement) {
  const fill = slider.querySelector<HTMLElement>('[data-featured-progress-fill]');
  if (fill) fill.style.animationPlayState = 'paused';
}

function resumeProgress(slider: HTMLElement) {
  const fill = slider.querySelector<HTMLElement>('[data-featured-progress-fill]');
  if (fill && fill.style.animation && fill.style.animation !== 'none') {
    fill.style.animationPlayState = 'running';
  }
}

export function initFeaturedBlogSliders(): void {
  const sliders = document.querySelectorAll<HTMLElement>('[data-featured-slider]');
  sliders.forEach((slider) => {
    if (slider.dataset.featuredSliderInit === 'true') return;
    slider.dataset.featuredSliderInit = 'true';

    const slides = [...slider.querySelectorAll<HTMLElement>('[data-featured-slide]')];
    const indicators = [...slider.querySelectorAll<HTMLButtonElement>('[data-featured-indicator]')];
    const prev = slider.querySelector<HTMLButtonElement>('[data-featured-prev]');
    const next = slider.querySelector<HTMLButtonElement>('[data-featured-next]');
    const autoplayToggle = slider.querySelector<HTMLButtonElement>('[data-featured-autoplay-toggle]');

    const mode = parseMode(slider);
    const intervalMs = Number(slider.dataset.autoplayInterval || (mode === 'home' ? 5000 : 3000));
    const pauseOnHover = slider.dataset.pauseOnHover === 'true';

    if (slides.length < 2) {
      slider.dataset.featuredSliderReady = 'true';
      return;
    }

    let active = 0;
    let tickTimer: ReturnType<typeof setTimeout> | undefined;
    let userPaused = false;
    let focusPaused = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setAutoplayUi = (playing: boolean) => {
      slider.classList.toggle('blog-featured--autoplay-paused', !playing);
      if (autoplayToggle) {
        const lang = slider.dataset.lang === 'ar' ? 'ar' : 'en';
        const pauseLabel = lang === 'ar' ? 'إيقاف التمرير التلقائي' : 'Pause automatic slideshow';
        const playLabel = lang === 'ar' ? 'تشغيل التمرير التلقائي' : 'Play automatic slideshow';
        autoplayToggle.setAttribute('aria-pressed', playing ? 'false' : 'true');
        autoplayToggle.setAttribute('aria-label', playing ? pauseLabel : playLabel);
        autoplayToggle.dataset.state = playing ? 'playing' : 'paused';
      }
    };

    const show = (index: number) => {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const selected = i === active;
        slide.classList.toggle('is-active', selected);
        slide.setAttribute('aria-hidden', selected ? 'false' : 'true');
      });
      indicators.forEach((indicator, i) => {
        const selected = i === active;
        indicator.classList.toggle('is-active', selected);
        indicator.setAttribute('aria-selected', selected ? 'true' : 'false');
      });
    };

    const clearTick = () => {
      if (tickTimer !== undefined) clearTimeout(tickTimer);
      tickTimer = undefined;
    };

    const scheduleTick = () => {
      clearTick();
      const running = shouldRunAutoplay(slider, { reduced, userPaused, focusPaused });
      setAutoplayUi(running);
      if (!running) {
        pauseProgress(slider);
        return;
      }
      restartProgress(slider, intervalMs, true);
      tickTimer = window.setTimeout(() => {
        show(active + 1);
        scheduleTick();
      }, intervalMs);
    };

    const onManualNav = () => {
      show(active);
      scheduleTick();
    };

    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => {
        show(index);
        scheduleTick();
      });
    });
    prev?.addEventListener('click', () => {
      show(active - 1);
      scheduleTick();
    });
    next?.addEventListener('click', () => {
      show(active + 1);
      scheduleTick();
    });

    if (pauseOnHover) {
      slider.addEventListener('mouseenter', () => {
        clearTick();
        pauseProgress(slider);
      });
      slider.addEventListener('mouseleave', () => scheduleTick());
    }

    slider.addEventListener('focusin', (event) => {
      const target = event.target as HTMLElement;
      if (target.closest('[data-featured-autoplay-toggle]')) return;
      focusPaused = true;
      clearTick();
      pauseProgress(slider);
      setAutoplayUi(false);
    });

    slider.addEventListener('focusout', (event) => {
      if (slider.contains(event.relatedTarget as Node | null)) return;
      focusPaused = false;
      scheduleTick();
    });

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        clearTick();
        pauseProgress(slider);
        setAutoplayUi(false);
      } else {
        scheduleTick();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    autoplayToggle?.addEventListener('click', () => {
      userPaused = !userPaused;
      const lang = slider.dataset.lang === 'ar' ? 'ar' : 'en';
      const label = autoplayToggle.querySelector('.blog-featured-autoplay-toggle__label');
      if (label) {
        if (userPaused) {
          label.textContent = lang === 'ar' ? 'تشغيل' : 'Play';
        } else {
          label.textContent = lang === 'ar' ? 'إيقاف' : 'Pause';
        }
      }
      scheduleTick();
    });

    slider.dataset.featuredSliderReady = 'true';
    slider.dataset.featuredTransitionMs = String(TRANSITION_MS);
    show(0);
    scheduleTick();
  });
}

if (typeof document !== 'undefined') {
  const run = () => initFeaturedBlogSliders();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
}