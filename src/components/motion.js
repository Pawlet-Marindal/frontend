export const easeOutExpo = [0.22, 1, 0.36, 1];

export const spring = {
  type: 'spring',
  stiffness: 380,
  damping: 32,
  mass: 0.8,
};

export const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: easeOutExpo } },
};

export const stagger = (delay = 0.035, start = 0.02) => ({
  hidden: {},
  show: { transition: { staggerChildren: delay, delayChildren: start } },
});

export const rowVariant = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.26, ease: easeOutExpo } },
};

export const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: easeOutExpo } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.14, ease: easeOutExpo } },
};

export const backdropVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2, ease: easeOutExpo } },
  exit: { opacity: 0, transition: { duration: 0.16, ease: easeOutExpo } },
};

export const modalVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring },
  exit: { opacity: 0, y: 16, scale: 0.98, transition: { duration: 0.16, ease: easeOutExpo } },
};

export const popVariants = {
  hidden: { opacity: 0, y: -8, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring },
  exit: { opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.14, ease: easeOutExpo } },
};
