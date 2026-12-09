import type { Variants, Transition } from 'motion';

// Spring configurations
export const springConfig = {
  gentle: { type: 'spring', stiffness: 120, damping: 18, mass: 1 } as Transition,
  bouncy: { type: 'spring', stiffness: 180, damping: 12, mass: 1 } as Transition,
  snappy: { type: 'spring', stiffness: 260, damping: 20, mass: 1 } as Transition,
  smooth: { type: 'spring', stiffness: 100, damping: 15, mass: 1 } as Transition,
  progress: { type: 'spring', stiffness: 80, damping: 12, mass: 1 } as Transition,
};

// Duration-based transitions
export const durationConfig = {
  fast: { duration: 0.15, ease: [0.23, 1, 0.32, 1] } as Transition,
  normal: { duration: 0.25, ease: [0.23, 1, 0.32, 1] } as Transition,
  slow: { duration: 0.4, ease: [0.77, 0, 0.175, 1] } as Transition,
  slower: { duration: 0.6, ease: [0.77, 0, 0.175, 1] } as Transition,
};

// Page entrance variants
export const pageVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: durationConfig.slow,
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: durationConfig.fast,
  },
};

// Stagger container for lists
export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 16, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: springConfig.gentle,
  },
  exit: {
    opacity: 0,
    y: -16,
    scale: 0.98,
    transition: durationConfig.fast,
  },
};

// Card hover/tap variants
export const cardVariants: Variants = {
  initial: { scale: 1, y: 0, boxShadow: 'var(--shadow-elevation-1)' },
  hover: {
    y: -4,
    boxShadow: 'var(--shadow-elevation-3)',
    transition: springConfig.gentle,
  },
  tap: {
    scale: 0.98,
    y: 0,
    boxShadow: 'var(--shadow-elevation-1)',
    transition: springConfig.snappy,
  },
};

// Button variants
export const buttonVariants: Variants = {
  initial: { scale: 1 },
  hover: { scale: 1.02, transition: springConfig.snappy },
  tap: { scale: 0.96, transition: springConfig.snappy },
};

// Modal/sheet variants
export const modalVariants: Variants = {
  initial: { opacity: 0, scale: 0.95, y: 20 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: springConfig.bouncy,
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 20,
    transition: durationConfig.fast,
  },
};

export const overlayVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: durationConfig.normal },
  exit: { opacity: 0, transition: durationConfig.fast },
};

// Progress bar variants
export const progressVariants: Variants = {
  initial: { scaleX: 0, originX: 0 },
  animate: (progress: number) => ({
    scaleX: progress / 100,
    originX: 0,
    transition: { ...springConfig.progress, duration: 1.2 },
  }),
};

// Number counter variants
export const counterVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: springConfig.gentle },
};

// Tooltip variants
export const tooltipVariants: Variants = {
  initial: { opacity: 0, scale: 0.9, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0, transition: springConfig.snappy },
  exit: { opacity: 0, scale: 0.9, y: 8, transition: durationConfig.fast },
};

// Floating action button
export const fabVariants: Variants = {
  initial: { scale: 0, rotate: -90 },
  animate: { scale: 1, rotate: 0, transition: springConfig.bouncy },
  hover: { scale: 1.1, transition: springConfig.snappy },
  tap: { scale: 0.95, transition: springConfig.snappy },
};

// Slide in/out for side panels
export const slideVariants: Variants = {
  initial: { x: '100%' },
  animate: { x: 0, transition: springConfig.smooth },
  exit: { x: '100%', transition: durationConfig.normal },
};

// Fade in/out
export const fadeVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: durationConfig.normal },
  exit: { opacity: 0, transition: durationConfig.fast },
};

// Scale in/out
export const scaleVariants: Variants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1, transition: springConfig.gentle },
  exit: { opacity: 0, scale: 0.9, transition: durationConfig.fast },
};

// Celebration animation for goal completion
export const celebrationVariants: Variants = {
  initial: { scale: 0, opacity: 0, rotate: -180 },
  animate: {
    scale: 1,
    opacity: 1,
    rotate: 0,
    transition: { type: 'spring', stiffness: 180, damping: 10, mass: 1 },
  },
  exit: {
    scale: 0,
    opacity: 0,
    rotate: 180,
    transition: durationConfig.normal,
  },
};

// Pulse for attention
export const pulseVariants: Variants = {
  initial: { scale: 1 },
  animate: {
    scale: [1, 1.05, 1],
    transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
  },
};

// Shake for errors
export const shakeVariants: Variants = {
  initial: { x: 0 },
  animate: {
    x: [0, -8, 8, -8, 8, 0],
    transition: { duration: 0.5, ease: 'easeInOut' },
  },
};

// Toast variants
export const toastVariants: Variants = {
  initial: { opacity: 0, x: 300, y: 20 },
  animate: { opacity: 1, x: 0, y: 0, transition: springConfig.gentle },
  exit: { opacity: 0, x: 300, y: 20, transition: durationConfig.fast },
};

// Reduced motion variants (minimal)
export const reducedMotionVariants = {
  page: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.01 } },
    exit: { opacity: 0, transition: { duration: 0.01 } },
  },
  card: {
    initial: {},
    hover: { transition: { duration: 0.01 } },
    tap: { transition: { duration: 0.01 } },
  },
  modal: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.01 } },
    exit: { opacity: 0, transition: { duration: 0.01 } },
  },
  progress: {
    initial: { scaleX: 0 },
    animate: (progress: number) => ({ scaleX: progress / 100, transition: { duration: 0.01 } }),
  },
  stagger: {
    initial: {},
    animate: { transition: { staggerChildren: 0 } },
  },
  tooltip: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.01 } },
    exit: { opacity: 0, transition: { duration: 0.01 } },
  },
};

// Helper to get variants based on reduced motion preference
export function getVariants<T extends Record<string, Variants>>(variants: T, _reducedMotion: boolean): T {
  return variants;
}