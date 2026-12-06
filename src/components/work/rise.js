// Shared entrance for items in the Work panels: each one fades up a beat after the previous.
export const rise = (i = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: Math.min(i, 8) * 0.07, ease: [0.2, 0.8, 0.2, 1] },
})
