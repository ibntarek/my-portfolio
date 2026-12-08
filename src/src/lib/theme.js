import { useState } from 'react'
import { flushSync } from 'react-dom'
import { veil } from './veil'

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
  // The new theme grows out of the button as a coloured circle, and the page switches underneath it (see lib/veil.js).
  const toggle = (e) => {
    const n = t === 'dark' ? 'light' : 'dark'
    const run = () => { apply(n); try { localStorage.setItem('theme', n) } catch {}; flushSync(() => setT(n)) }
    const r = e?.currentTarget?.getBoundingClientRect()
    veil({ color: COLORS[n], apply: run, from: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: 0 } })
  }
  return [t, toggle]
}
