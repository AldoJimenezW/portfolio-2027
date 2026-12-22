/**
 * Shared GSAP setup for the scroll and load animations. Imported only by the components
 * that animate, so GSAP never loads on pages without them.
 *
 * With reduced motion, `.js-mov` is never added: sections keep their static layout and
 * only the state changes that carry meaning (the process viewer, the before/after switch)
 * still run, without movement.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reducedMotion) document.documentElement.classList.add('js-mov');

// Text reflows when the web fonts arrive: recompute trigger positions once they are in.
void document.fonts?.ready.then(() => ScrollTrigger.refresh());

/** Wide layout breakpoint used by the design (two columns above 900px). */
export const isWide = () => window.innerWidth > 900;

export { gsap, ScrollTrigger };
