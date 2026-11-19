import { animate, inView, stagger } from 'motion';

const MAX_TILT_DEG = 6.75;
const ACTIVE_LIFT_PX = -6;
const SMOOTHING = 0.22;
const SETTLE_SMOOTHING = 0.2;
function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function canPointerTilt(): boolean {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

type TiltController = {
  card: HTMLElement;
  tilt: HTMLElement;
  sheen: HTMLElement | null;
  rtl: boolean;
  rafId: number | null;
  pointerActive: boolean;
  settling: boolean;
  curRotX: number;
  curRotY: number;
  tgtRotX: number;
  tgtRotY: number;
  lift: number;
};

function applyTiltTransform(ctrl: TiltController): void {
  const depth = Math.min(14, Math.hypot(ctrl.curRotX, ctrl.curRotY) * 1.6);
  ctrl.tilt.style.transform = `rotateX(${ctrl.curRotX}deg) rotateY(${ctrl.curRotY}deg) translateY(${ctrl.lift}px) translateZ(${depth}px)`;
}

function runTiltFrame(ctrl: TiltController): void {
  if (!ctrl.pointerActive && !ctrl.settling) {
    ctrl.rafId = null;
    return;
  }

  const blend = ctrl.pointerActive ? SMOOTHING : SETTLE_SMOOTHING;
  ctrl.curRotX += (ctrl.tgtRotX - ctrl.curRotX) * blend;
  ctrl.curRotY += (ctrl.tgtRotY - ctrl.curRotY) * blend;
  ctrl.lift += (ctrl.pointerActive ? ACTIVE_LIFT_PX - ctrl.lift : 0 - ctrl.lift) * blend;

  applyTiltTransform(ctrl);

  const settled =
    !ctrl.pointerActive &&
    Math.abs(ctrl.curRotX) < 0.02 &&
    Math.abs(ctrl.curRotY) < 0.02 &&
    Math.abs(ctrl.lift) < 0.05;

  if (settled) {
    ctrl.settling = false;
    ctrl.curRotX = ctrl.curRotY = 0;
    ctrl.lift = 0;
    applyTiltTransform(ctrl);
    ctrl.rafId = null;
    return;
  }

  ctrl.rafId = requestAnimationFrame(() => runTiltFrame(ctrl));
}

function scheduleTiltFrame(ctrl: TiltController): void {
  if (ctrl.rafId == null) {
    ctrl.rafId = requestAnimationFrame(() => runTiltFrame(ctrl));
  }
}

function triggerSheen(ctrl: TiltController): void {
  if (!ctrl.sheen) return;
  ctrl.sheen.classList.remove('is-active');
  // Force reflow so re-entering the card can replay the sweep.
  void ctrl.sheen.offsetWidth;
  ctrl.sheen.classList.add('is-active');
  const onEnd = () => {
    ctrl.sheen?.classList.remove('is-active');
    ctrl.sheen?.removeEventListener('animationend', onEnd);
  };
  ctrl.sheen.addEventListener('animationend', onEnd);
}

function updateTiltTargets(ctrl: TiltController, event: PointerEvent): void {
  const rect = ctrl.card.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const nx = (event.clientX - rect.left) / rect.width - 0.5;
  const ny = (event.clientY - rect.top) / rect.height - 0.5;
  const edgeBoost = Math.min(1.12, Math.hypot(nx * 2, ny * 2) * 0.45 + 0.92);
  const dir = ctrl.rtl ? -1 : 1;

  ctrl.tgtRotY = nx * MAX_TILT_DEG * 2 * dir * edgeBoost;
  ctrl.tgtRotX = -ny * MAX_TILT_DEG * 2 * edgeBoost;
}

function bindCardTilt(ctrl: TiltController): void {
  const onEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    ctrl.pointerActive = true;
    ctrl.settling = false;
    triggerSheen(ctrl);
    updateTiltTargets(ctrl, event);
    scheduleTiltFrame(ctrl);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !ctrl.pointerActive) return;
    updateTiltTargets(ctrl, event);
    scheduleTiltFrame(ctrl);
  };

  const onLeave = () => {
    if (!ctrl.pointerActive) return;
    ctrl.pointerActive = false;
    ctrl.tgtRotX = 0;
    ctrl.tgtRotY = 0;
    ctrl.settling = true;
    scheduleTiltFrame(ctrl);
  };

  ctrl.card.addEventListener('pointerenter', onEnter);
  ctrl.card.addEventListener('pointermove', onMove);
  ctrl.card.addEventListener('pointerleave', onLeave);
  ctrl.card.addEventListener('pointercancel', onLeave);
}

type PanelTracerState = {
  panel: HTMLElement;
  tracer: SVGRectElement;
  stop?: () => void;
};

function initIntroPanelTracer(root: HTMLElement): void {
  if (prefersReducedMotion() || !canPointerTilt()) return;

  const panel = root.querySelector<HTMLElement>('[data-journey-intro-panel]');
  const tracer = root.querySelector<SVGRectElement>('[data-journey-panel-tracer]');
  if (!panel || !tracer) return;

  const state: PanelTracerState = { panel, tracer };

  const runTracer = () => {
    state.stop?.();
    panel.classList.add('is-tracer-active');
    const controls = animate(
      tracer,
      { strokeDashoffset: [1, 0] },
      { duration: 2.4, easing: [0.45, 0, 0.25, 1], repeat: Infinity },
    );
    state.stop = () => controls.stop();
  };

  const stopTracer = () => {
    state.stop?.();
    state.stop = undefined;
    panel.classList.remove('is-tracer-active');
    animate(tracer, { strokeDashoffset: 1 }, { duration: 0.35, easing: 'ease-out' });
  };

  panel.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    runTracer();
  });
  panel.addEventListener('pointerleave', stopTracer);
  panel.addEventListener('pointercancel', stopTracer);
}

function initHomeJourneyPointerTilt(root: HTMLElement): void {
  if (prefersReducedMotion() || !canPointerTilt()) return;

  root.classList.add('home-journey--pointer-tilt');
  const rtl = root.dataset.lang === 'ar';

  root.querySelectorAll<HTMLElement>('[data-journey-card]').forEach((card) => {
    const tilt = card.querySelector<HTMLElement>('[data-journey-tilt]');
    if (!tilt) return;

    const ctrl: TiltController = {
      card,
      tilt,
      sheen: card.querySelector<HTMLElement>('[data-journey-sheen]'),
      rtl,
      rafId: null,
      pointerActive: false,
      settling: false,
      curRotX: 0,
      curRotY: 0,
      tgtRotX: 0,
      tgtRotY: 0,
      lift: 0,
    };

    bindCardTilt(ctrl);
  });
}

export function initHomeLandingMotion(): void {
  const roots = document.querySelectorAll<HTMLElement>('[data-home-journey]');
  if (!roots.length) return;

  roots.forEach((root) => {
    initHomeJourneyPointerTilt(root);
    initIntroPanelTracer(root);

    if (prefersReducedMotion()) return;

    root.classList.add('home-journey--motion');
    const lang = root.dataset.lang === 'ar' ? 'ar' : 'en';
    const rise = lang === 'ar' ? 20 : 20;
    const cardShift = lang === 'ar' ? -14 : 14;

    inView(
      root,
      () => {
        const accent = root.querySelector<HTMLElement>('[data-journey-accent]');
        const heading = root.querySelector<HTMLElement>('[data-journey-heading]');
        const introPanel = root.querySelector<HTMLElement>('[data-journey-intro-panel]');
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

        if (introPanel) {
          animate(
            introPanel,
            { opacity: [0, 1], y: [18, 0] },
            { duration: 0.62, delay: 0.22, easing: [0.22, 1, 0.36, 1] },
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