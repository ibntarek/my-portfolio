import { useEffect, useRef } from 'react'

const TARGET = 'a,button,[role="button"],[role="switch"],input,textarea,select,summary,[data-cursor]'
const lerp = (a, b, k) => a + (b - a) * k

// Targeting-reticle cursor: four rotating corner brackets that lock onto
// buttons and links. Only on devices with a real mouse.
export default function Cursor() {
  const ring = useRef(null)
  const dot = useRef(null)

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return   // people who asked for less motion keep the plain system pointer
    const root = document.documentElement
    root.classList.add('has-cursor')

    const m = { x: -100, y: -100 }
    const r = { cx: -100, cy: -100, w: 38, h: 38, rot: 0, sc: 1 }
    let hover = null, down = false, raf = 0

    const move = (e) => { m.x = e.clientX; m.y = e.clientY; root.classList.add('cursor-on') }
    const over = (e) => { hover = e.target.closest?.(TARGET) || null }
    const press = () => { down = true }
    const release = () => { down = false }
    const leave = () => root.classList.remove('cursor-on')

    const tick = () => {
      raf = requestAnimationFrame(tick)
      let tx = m.x, ty = m.y, tw = 38, th = 38, snap = false
      if (hover && !hover.isConnected) hover = null
      if (hover) {
        const b = hover.getBoundingClientRect()
        if (b.width <= 340 && b.height <= 110) {       // small enough: wrap the element
          tx = b.left + b.width / 2; ty = b.top + b.height / 2; tw = b.width + 14; th = b.height + 14; snap = true
        } else { tw = th = 58 }                         // big element: just grow
      }
      if (down) { tw *= 0.85; th *= 0.85 }
      r.cx = lerp(r.cx, tx, snap ? 0.3 : 0.22)
      r.cy = lerp(r.cy, ty, snap ? 0.3 : 0.22)
      r.w = lerp(r.w, tw, 0.22); r.h = lerp(r.h, th, 0.22)
      r.rot = snap ? lerp(r.rot, Math.round(r.rot / 180) * 180, 0.25) : r.rot + (reduce ? 0 : 0.6)
      root.dataset.cursor = hover ? 'hover' : ''
      ring.current.style.width = r.w + 'px'
      ring.current.style.height = r.h + 'px'
      ring.current.style.transform = `translate(${r.cx - r.w / 2}px, ${r.cy - r.h / 2}px) rotate(${r.rot}deg)`
      dot.current.style.transform = `translate(${m.x}px, ${m.y}px) scale(${down ? 1.8 : 1})`
    }

    addEventListener('pointermove', move)
    addEventListener('pointerover', over)
    addEventListener('pointerdown', press)
    addEventListener('pointerup', release)
    document.documentElement.addEventListener('mouseleave', leave)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move); removeEventListener('pointerover', over)
      removeEventListener('pointerdown', press); removeEventListener('pointerup', release)
      document.documentElement.removeEventListener('mouseleave', leave)
      root.classList.remove('has-cursor', 'cursor-on'); delete root.dataset.cursor
    }
  }, [])

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true"><i /><i /><i /><i /></div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  )
}
