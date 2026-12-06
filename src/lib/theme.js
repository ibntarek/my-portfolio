import { useState } from 'react'
import { flushSync } from 'react-dom'

const COLORS = { dark: '#02070A', light: '#EEF4FF' }
const apply = (t) => {
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[t])
}
let saved = null
try { saved = localStorage.getItem('theme') } catch {}
apply(saved || 'dark')

export function useTheme() {
  const [t, setT] = useState(document.documentElement.dataset.theme)
  // The new theme grows out of the button as a circle (View Transitions API; plain switch elsewhere).
  const toggle = (e) => {
    const n = t === 'dark' ? 'light' : 'dark'
    const run = () => { apply(n); try { localStorage.setItem('theme', n) } catch {}; flushSync(() => setT(n)) }
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return run()
    const r = e?.currentTarget?.getBoundingClientRect()
    const x = r ? r.left + r.width / 2 : innerWidth / 2, y = r ? r.top + r.height / 2 : 0
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document.startViewTransition(run).ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      ),
    ).catch(() => {})
  }
  return [t, toggle]
}
