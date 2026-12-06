import { useEffect, useRef, useState } from 'react'

// Friendly security-bot: eyes follow the pointer, it blinks, floats, and smiles when you hover it.
// Colours come from the theme (--accent head, dark screen, cyan eyes).
export default function BotIcon({ label = 'Friendly security bot', className = '' }) {
  const eyes = useRef(null)
  const box = useRef(null)
  const [happy, setHappy] = useState(false)

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const move = (e) => {
      const r = box.current?.getBoundingClientRect(); if (!r || !eyes.current) return
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260)
      eyes.current.style.transform = `translate(${(dx / d) * 5 * k}px, ${(dy / d) * 4 * k}px)`
    }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])

  return (
    <div ref={box} className={`bot ${className}`} data-happy={happy} onPointerEnter={() => setHappy(true)} onPointerLeave={() => setHappy(false)} onPointerDown={() => setHappy(true)}>
      <svg viewBox="0 0 120 120" role="img" aria-label={label} className="bot-svg">
        <ellipse className="bot-shadow" cx="60" cy="112" rx="26" ry="4.5" />
        <g className="bot-body">
          {/* antenna */}
          <path d="M60 24V12" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
          <circle className="bot-bulb" cx="60" cy="9" r="5" />
          {/* ears */}
          <rect x="8" y="52" width="14" height="26" rx="6" className="bot-ear" />
          <rect x="98" y="52" width="14" height="26" rx="6" className="bot-ear" />
          {/* head */}
          <path className="bot-head" d="M24 40c0-9 7-16 16-16h40c9 0 16 7 16 16v42c0 9-7 16-16 16H40c-9 0-16-7-16-16z" />
          <path className="bot-shine" d="M32 34c2-4 6-6 11-6h34" fill="none" strokeWidth="3" strokeLinecap="round" />
          {/* screen */}
          <rect className="bot-screen" x="32" y="42" width="56" height="42" rx="15" />
          <g ref={eyes} className="bot-eyes">
            <g className="bot-eyes-open">
              <rect className="bot-eye" x="43" y="54" width="12" height="17" rx="6" />
              <rect className="bot-eye" x="65" y="54" width="12" height="17" rx="6" />
            </g>
            <g className="bot-eyes-happy" fill="none" strokeWidth="4.5" strokeLinecap="round">
              <path d="M42 66q7-12 14 0" /><path d="M64 66q7-12 14 0" />
            </g>
          </g>
          <path className="bot-mouth" d="M53 78q7 5 14 0" fill="none" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  )
}
