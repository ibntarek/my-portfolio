import { useEffect, useState } from 'react'
import { useIntroDone } from '../../lib/intro'

// Types each line like code, holds, fades out, then types the next one (never two at once).
// Remount with a new `key` (the language) to restart.
export default function Taglines({ lines, rtl = false }) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(0)
  const [phase, setPhase] = useState('type') // type → hold → out
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const chars = [...lines[i]]
  const go = useIntroDone()

  useEffect(() => {
    if (!go) return
    let id
    if (phase === 'type') {
      if (reduce) { setN(chars.length); setPhase('hold'); return }
      id = setTimeout(() => (n < chars.length ? setN(n + 1) : setPhase('hold')), n === 0 ? 700 : 38)
    } else if (phase === 'hold') {
      id = setTimeout(() => setPhase('out'), 2600)
    } else {
      id = setTimeout(() => { setI((i + 1) % lines.length); setN(0); setPhase('type') }, 600)
    }
    return () => clearTimeout(id)
  }, [go, phase, n, i, chars.length, lines.length, reduce])

  return (
    <p dir={rtl ? 'rtl' : 'ltr'} aria-label={lines.join(' ')}
      className={`mt-6 min-h-[3.4rem] text-start text-muted transition-opacity duration-500 md:min-h-[1.75rem] ${rtl ? 'text-base md:text-lg' : 'font-mono text-sm'} ${phase === 'out' ? 'opacity-0' : 'opacity-100'}`}>
      <span aria-hidden><span className="text-accent">{rtl ? '«' : '//'}</span> {chars.slice(0, n).join('')}<span className="caret" /></span>
    </p>
  )
}
