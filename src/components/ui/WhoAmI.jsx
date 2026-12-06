import { useEffect, useState } from 'react'
import { useIntroDone } from '../../lib/intro'

// Terminal-style chip that types "whoami" once, then keeps a blinking caret.
export default function WhoAmI({ text = 'whoami' }) {
  const [n, setN] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? text.length : 0))
  const go = useIntroDone()
  useEffect(() => {
    if (!go || n >= text.length) return
    const id = setTimeout(() => setN(n + 1), n === 0 ? 500 : 110)
    return () => clearTimeout(id)
  }, [n, text, go])
  return (
    <p dir="ltr" aria-label={text} className="mb-7 inline-flex items-center rounded-full border border-line bg-bg2/70 px-5 py-2.5 font-mono text-sm backdrop-blur md:text-base">
      <span className="me-2.5 font-bold text-[var(--accent-text)]" aria-hidden>$</span>
      <span className="text-primary" aria-hidden>{text.slice(0, n)}</span>
      <span className="caret" aria-hidden />
    </p>
  )
}
