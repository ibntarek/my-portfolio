import { useRef } from 'react'

// Card that tilts toward the pointer and shows a soft spotlight. Does nothing on touch screens.
// The OUTER wrapper is static and receives the pointer; only the INNER card tilts. If the hovered element itself moved/rotated,
// its edge would slide out from under the pointer and flicker (very visible in Firefox).
export default function TiltCard({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null)
  const fine = typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches
  const move = (e) => {
    if (!fine) return
    const el = ref.current, r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    el.style.setProperty('--rx', `${((0.5 - y) * 6).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${((x - 0.5) * 8).toFixed(2)}deg`)
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
  }
  const leave = () => { const el = ref.current; el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg') }
  return (
    <div ref={ref} className="tilt-hit h-full" onPointerMove={move} onPointerLeave={leave}>
      <Tag className={`tilt ${className}`} {...rest}>{children}</Tag>
    </div>
  )
}
