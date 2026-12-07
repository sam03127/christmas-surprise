import type { Variants } from 'framer-motion';

/** Shared easing curve — a slow, graceful settle. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Gentle fade and rise used for text reveals. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

/** Container variant that staggers its children. */
export const stagger = (gap = 0.12, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

/** Scene-level transition for the experience. */
export const sceneTransition = {
  initial: { opacity: 0, filter: 'blur(8px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.9, ease: EASE } },
  exit: { opacity: 0, filter: 'blur(6px)', transition: { duration: 0.5, ease: EASE } },
};
