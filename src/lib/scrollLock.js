// One place that locks page scrolling (menu page open). Lenis (smooth scroll) ignores the plain CSS lock,
// so it has to be stopped too, otherwise the page moves behind the menu and the progress bar / back-to-top button react.
let lenis = null
export const registerLenis = (l) => { lenis = l }
export function scrollToY(y, { smooth = false } = {}) {
  if (lenis) lenis.scrollTo(y, smooth ? { duration: 1.1 } : { immediate: true, force: true })
  else scrollTo({ top: y, behavior: smooth ? 'smooth' : 'instant' })
}
export function lockScroll(on) {
  const root = document.documentElement
  root.classList.toggle('menu-open', on)
  root.style.overflow = on ? 'hidden' : ''
  if (on) lenis?.stop(); else lenis?.start()
}
