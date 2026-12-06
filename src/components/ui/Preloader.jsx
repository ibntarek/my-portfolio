import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import head from '../../assets/logo-head.webp'
import shield from '../../assets/logo-shield.webp'
import site from '../../content/site'
import { useLocation } from 'react-router-dom'
import { finishIntro, forceReady, markReady, markTyped, seen, useAssetsReady, waitFor } from '../../lib/intro'
import aboutPhoto from '../../assets/about-photo.webp'

const NAME = site.name.en.toUpperCase()          // always Latin: letter-by-letter decoding does not suit joined Arabic letters
const GLYPHS = '!<>-_\\/[]{}=+*^?#01'
const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
// Typing is driven by TICKS (one letter step per 40 ms tick, never skipped), not by the clock: when the browser is busy
// starting the 3D hero a tick can arrive late, but every letter is still drawn before the screen can close.
const TICK = 30
const START_T = reduce ? 0 : seen ? 18 : 26          // the name starts while the wolf is still settling (~0.8 s)
const STEP_T = reduce ? 0 : seen ? 1 : 2              // ticks per letter (~60 ms)
const HOLD_T = reduce ? 14 : 30                       // the finished name stays at least ~0.9 s
const END_T = START_T + NAME.length * STEP_T + HOLD_T
const MAX_MS = 12000                                  // never hang: after this the name is shown at once and the screen closes
const decode = (src) => new Promise((res) => { const i = new Image(); i.src = src; (i.decode ? i.decode() : Promise.resolve()).then(res, res) })

// Intro: the wolf head and the shield fly together, the name is typed out like code (scrambled glyphs that settle into
// letters), then two panels part to reveal the hero. It lifts as soon as the typing is done AND fonts + the 3D hero are ready.
export default function Preloader() {
  const { pathname } = useLocation()
  const [k, setK] = useState(0)
  const [show, setShow] = useState(true)
  const ready = useAssetsReady()
  const readyRef = useRef(ready)
  readyRef.current = ready

  useEffect(() => {
    // the page opens only when everything on it is ready: fonts, the 3D hero (starts after the name), the About photo, the Work 3D code
    waitFor(pathname === '/' ? ['fonts', 'hero3d', 'images', 'work'] : ['fonts'])
    const safety = setTimeout(forceReady, MAX_MS)               // never hang forever
    return () => clearTimeout(safety)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!show) return
    const t0 = performance.now()
    let n = 0
    const id = setInterval(() => {
      n += 1
      if (performance.now() - t0 > MAX_MS) n = Math.max(n, END_T)
      setK(n)
      if (n >= END_T && readyRef.current) {
        clearInterval(id)
        setShow(false); finishIntro(); (window.requestIdleCallback || setTimeout)(() => import('../three/WorkScene'))
      }
    }, TICK)
    return () => clearInterval(id)
  }, [show])

  const done = STEP_T ? Math.max(0, Math.floor((k - START_T) / STEP_T)) : NAME.length   // letters already settled
  const vis = k >= START_T || !STEP_T ? Math.min(NAME.length, done + 3) : 0     // letters on screen (settled + a few scrambling ones)
  const shown = [...NAME.slice(0, vis)].map((ch, i) => (ch === ' ' || i < done ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join('')
  const rest = NAME.slice(vis)                                                // invisible, only keeps the layout from jumping
  const finished = done >= NAME.length
  useEffect(() => {
    if (!finished) return
    markTyped()                                                  // name is on screen → start the heavy work behind it
    if (pathname !== '/') return
    decode(aboutPhoto).then(() => markReady('images'))
    import('../three/WorkScene').then(() => markReady('work'), () => markReady('work'))
  }, [finished]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {show && (
        <motion.div key="pl" dir="ltr" className="fixed inset-0 z-[100]" role="status" aria-label={site.name.en} exit={{ transition: { duration: 0.9 } }}>
          {/* two panels that part like a curtain */}
          <motion.div className="absolute inset-x-0 top-0 h-1/2 bg-bg" exit={{ y: '-100%' }} transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1], delay: 0.15 }} />
          <motion.div className="absolute inset-x-0 bottom-0 h-1/2 bg-bg" exit={{ y: '100%' }} transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1], delay: 0.15 }} />
          <motion.div className="preloader-grid" aria-hidden exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
          <motion.div className="absolute inset-0 grid place-items-center px-6" exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.35 }}>
            <div className="w-full max-w-md text-center">
              <div className="relative mx-auto size-40 sm:size-52">
                <motion.span aria-hidden className="absolute inset-[10%] rounded-full" style={{ background: 'radial-gradient(circle, var(--primary), transparent 70%)' }}
                  initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: [0, 0.65, 0.1, 0.55, 0.06, 0.5], scale: [0.5, 1.7, 1.25, 1.6, 1.2, 1.5] }} transition={{ duration: 4.5, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }} />
                <motion.img src={shield} alt="" className="absolute inset-0 size-full"
                  initial={{ opacity: 0, y: 110, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }} />
                <motion.img src={head} alt="" className="absolute inset-0 size-full"
                  initial={{ opacity: 0, y: -130, x: -40, rotate: -16 }} animate={{ opacity: 1, y: 0, x: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 13, delay: 0.35 }} />
              </div>

              {/* the name, typed like code */}
              <div aria-hidden className="mt-8 flex h-10 items-center justify-center font-mono text-xl font-bold tracking-[0.16em] sm:h-12 sm:text-3xl">
                <span className="me-3 text-accent">{'>'}</span>
                <span className={finished ? 'gradient-text' : 'text-text'}>{shown}</span>
                <span className="caret" />
                <span className="opacity-0">{rest}</span>
              </div>
              <motion.div aria-hidden className="mx-auto mt-3 h-[2px] rounded-full" style={{ background: 'linear-gradient(90deg, transparent, var(--primary), var(--accent), transparent)' }}
                initial={{ width: 0, opacity: 0 }} animate={{ width: finished ? '70%' : 0, opacity: finished ? 1 : 0 }} transition={{ duration: 0.45, ease: 'easeOut' }} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
