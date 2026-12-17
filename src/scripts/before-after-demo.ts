/**
 * Before/after demo: switches between the "before" (spreadsheet + WhatsApp) and
 * "after" (app) views.
 *
 * - Toggle buttons use aria-pressed.
 * - The hidden view gets aria-hidden="true" and inert, so screen readers and the
 *   keyboard only reach the visible one.
 * - Autoplay (every 6 s) only runs while the demo is on screen, never with reduced
 *   motion, and stops for good as soon as the user interacts with the demo.
 *
 * Expected markup (see BeforeAfterDemo.astro):
 *   [data-demo] root with data-state, [data-demo-set="before|after"] buttons,
 *   [data-demo-view="before|after"] views, optional [data-demo-file] with
 *   data-before / data-after labels.
 */

export type DemoState = 'before' | 'after';

export const AUTOPLAY_INTERVAL_MS = 6000;

export function nextState(state: DemoState): DemoState {
  return state === 'before' ? 'after' : 'before';
}

export function isDemoState(value: unknown): value is DemoState {
  return value === 'before' || value === 'after';
}

interface Options {
  reduceMotion: boolean;
  interval?: number;
}

export function initBeforeAfterDemo(
  root: HTMLElement,
  { reduceMotion, interval = AUTOPLAY_INTERVAL_MS }: Options,
): void {
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-demo-set]'));
  const views = Array.from(root.querySelectorAll<HTMLElement>('[data-demo-view]'));
  const fileLabel = root.querySelector<HTMLElement>('[data-demo-file]');

  let state: DemoState = isDemoState(root.dataset.state) ? root.dataset.state : 'before';
  let autoplay = !reduceMotion;
  let onScreen = false;
  let timer: number | undefined;

  const show = (next: DemoState) => {
    state = next;
    root.dataset.state = next;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.demoSet === next));
    }
    for (const view of views) {
      const hidden = view.dataset.demoView !== next;
      view.setAttribute('aria-hidden', String(hidden));
      view.inert = hidden;
    }
    if (fileLabel) fileLabel.textContent = fileLabel.dataset[next] ?? '';
  };

  const restartProgressBar = () => {
    root.classList.remove('playing');
    void root.offsetWidth; // Restart the CSS animation.
    root.classList.add('playing');
  };

  const schedule = () => {
    window.clearTimeout(timer);
    if (!autoplay || !onScreen) {
      root.classList.remove('playing');
      return;
    }
    restartProgressBar();
    timer = window.setTimeout(() => {
      show(nextState(state));
      schedule();
    }, interval);
  };

  const stopAutoplay = () => {
    if (!autoplay) return;
    autoplay = false;
    schedule();
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      stopAutoplay();
      const target = button.dataset.demoSet;
      if (isDemoState(target)) show(target);
    });
  }
  // Any interaction (pointer or keyboard focus) hands control to the user.
  root.addEventListener('pointerdown', stopAutoplay);
  root.addEventListener('focusin', stopAutoplay);

  show(state);

  if (autoplay) {
    new IntersectionObserver(
      ([entry]) => {
        onScreen = entry?.isIntersecting ?? false;
        schedule();
      },
      { threshold: 0.4 },
    ).observe(root);
  }
}
