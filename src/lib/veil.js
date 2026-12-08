// A very cheap page-switch effect for the theme / language buttons.
// A plain coloured sheet covers the page (only opacity / a simple clip-path animate, so it stays smooth even on a weak phone);
// the heavy work (switching the theme or the language, which re-styles the whole page) happens while the sheet hides it;
// then the sheet fades away. Replaces the full-page snapshot of the View Transitions API, which stuttered on phones and big screens.
let busy = false
const root = () => document.documentElement
const raf2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
const done = (a) => a.finished.catch(() => {})

export async function veil({ color, apply, ready, from }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce || busy) { apply(); return }          // reduced motion, or a second tap while it is running → just switch
  busy = true
  const el = document.createElement('div')
  el.setAttribute('aria-hidden', 'true')
  el.style.cssText = `position:fixed;inset:0;z-index:2147483000;pointer-events:none;background:${color};`
  let inA
  if (from) {                                      // grows out of the button (theme)
    const r = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y))
    el.style.clipPath = `circle(0px at ${from.x}px ${from.y}px)`
    document.body.appendChild(el)
    inA = el.animate({ clipPath: [`circle(0px at ${from.x}px ${from.y}px)`, `circle(${r}px at ${from.x}px ${from.y}px)`] }, { duration: 300, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' })
  } else {                                         // quick fade (language)
    el.style.opacity = '0'
    document.body.appendChild(el)
    inA = el.animate({ opacity: [0, 1] }, { duration: 120, easing: 'ease-out', fill: 'forwards' })
  }
  await done(inA)
  root().classList.add('swap')                     // no colour/size transitions while everything changes at once
  try { await apply(); await raf2(); await ready?.() } catch {}
  await raf2()
  root().classList.remove('swap')
  await done(el.animate({ opacity: [1, 0] }, { duration: 240, easing: 'ease-out', fill: 'forwards' }))
  el.remove(); busy = false
}
