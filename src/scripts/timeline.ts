/**
 * Process timeline: fills the vertical line as the reader scrolls past it and marks the
 * steps already reached. Never runs with reduced motion (the line is then shown full).
 * The progress is passed to CSS as --progress via CSSOM, which the CSP allows.
 */

/** 0–1 share of the timeline that is above the "reading line" (60% down the viewport). */
export function timelineProgress(top: number, height: number, viewportHeight: number): number {
  if (height <= 0) return 1;
  const readingLine = viewportHeight * 0.6;
  return Math.min(1, Math.max(0, (readingLine - top) / height));
}

export function initTimeline(root: HTMLElement): void {
  const items = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
  let frame = 0;

  const update = () => {
    frame = 0;
    const rect = root.getBoundingClientRect();
    const progress = timelineProgress(rect.top, rect.height, window.innerHeight);
    root.style.setProperty('--progress', progress.toFixed(3));
    for (const item of items) {
      item.classList.toggle('on', item.getBoundingClientRect().top < window.innerHeight * 0.6);
    }
  };

  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  root.classList.add('animated');
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
