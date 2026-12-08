import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { Layers, Code, Wrench, Bug, ChevronDown, MousePointerClick } from 'lucide-react'
import Section from '../ui/Section'
import Quote from '../ui/Quote'
import skills from '../../content/skills'

// One icon per group (shown in the ring and in the list). Unknown groups fall back to Layers.
const ICONS = { foundations: Layers, programming: Code, vulns: Bug, tools: Wrench }
const seg = (i) => (i % 4) + 1

// ── ring geometry (viewBox 400×400) ──
const C = 200, R = 182, RIN = 100, GAP = 10, ROUND = 7
const pt = (a, r) => [C + r * Math.cos(a), C + r * Math.sin(a)]
function sector(a0, a1) {
  // constant-width gap between segments; the same-colour stroke rounds the corners
  const o = R - ROUND / 2, i = RIN + ROUND / 2
  const off = (r) => (GAP / 2 + ROUND / 2) / r
  const [x1, y1] = pt(a0 + off(o), o), [x2, y2] = pt(a1 - off(o), o)
  const [x3, y3] = pt(a1 - off(i), i), [x4, y4] = pt(a0 + off(i), i)
  return `M${x1} ${y1}A${o} ${o} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${i} ${i} 0 0 0 ${x4} ${y4}Z`
}

// Infographic: a ring split into one segment per area. CLICK / tap a segment (or a row) to open it. (Opening on hover re-ran the accordion
// animation every time the pointer crossed a row, which made the page stutter.) The ring looks like buttons: pointer cursor, a gentle pulse
// until the first click, and a hint line under it.
const ORDER = { done: 0, basic: 1, learning: 2 }   // inside every group: full circle, then half, then empty
export default function Expertise() {
  const { t } = useTranslation()
  const [active, setActive] = useState(0)
  const [touched, setTouched] = useState(false)   // false until the first click → the ring pulses to invite it
  const pick = (i) => { setActive(i); setTouched(true) }                              // ring segment: open that area
  const toggle = (i) => { setActive((a) => (a === i ? -1 : i)); setTouched(true) }    // arrow / header of a row: open it, or close it when it is already open (-1 = all closed)
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '-80px' })
  const live = useInView(ref, { margin: '120px' })   // the dotted orbit only spins while the ring is near the screen

  const stages = skills.map((g) => ({ ...g, items: [...g.items].sort((a, b) => ORDER[a.status] - ORDER[b.status]), Icon: ICONS[g.group] || Layers, name: t('expertise.' + g.group) }))
  const n = stages.length, span = (Math.PI * 2) / n
  const total = stages.reduce((a, g) => a + g.items.length, 0)
  const cur = stages[active]   // undefined while every area is closed

  return (
    <Section id="expertise" title={t('expertise.title')}>
      <div className="mb-12 text-center">
        <div dir="ltr" className="flex items-center gap-4"><span className="verse-rule" /><p lang="ar" dir="rtl" className="font-quran gradient-text text-3xl leading-loose md:text-5xl">{t('expertise.verse')}</p><span className="verse-rule verse-rule--end" /></div>
        <p className="mt-2 font-mono text-xs font-medium tracking-widest text-muted rtl:font-semibold">{t('expertise.verseRef')}</p>
      </div>

      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,460px)_1fr] lg:gap-20">
        {/* ring */}
        <div>
        <div ref={ref} className="relative mx-auto aspect-square w-full max-w-[420px] lg:max-w-[460px]">
          <svg viewBox="0 0 400 400" className="size-full overflow-visible" role="group" aria-label={t('expertise.title')}>
            <circle cx={C} cy={C} r={R + 12} className={`ring-orbit ${live ? '' : 'is-paused'}`} />
            {stages.map((g, i) => {
              const a0 = -Math.PI / 2 - span / 2 + i * span, mid = a0 + span / 2
              const [ix, iy] = pt(mid, (R + RIN) / 2)
              const on = active === i
              return (
                <g key={g.group} className={`seg ${seen ? 'seg-in' : ''}`} style={{ '--i': i }}>
                  <g className="seg-pop" data-on={on} data-hint={!touched && !on ? 'true' : undefined} role="button" tabIndex={0} aria-pressed={on} aria-label={g.name}
                    style={{ color: `var(--seg${seg(i)})`, transform: on ? `translate(${Math.cos(mid) * 13}px, ${Math.sin(mid) * 13}px)` : 'none' }}
                    onClick={() => pick(i)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i) } }}>
                    <path d={sector(a0, a0 + span)} fill="currentColor" stroke="currentColor" strokeWidth={ROUND} strokeLinejoin="round" />
                    <g style={{ pointerEvents: 'none' }}><g.Icon x={ix - 17} y={iy - 17} width={34} height={34} strokeWidth={1.8} style={{ color: `var(--on-seg${seg(i)})` }} /></g>
                  </g>
                </g>
              )
            })}
          </svg>
          {/* centre of the ring: the open area */}
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.25 }} className="w-[40%] text-center">
                <p className="font-heading gradient-text text-5xl leading-none md:text-6xl">{cur ? cur.items.length : total}</p>
                <p className="mt-2 font-display text-sm leading-tight md:text-base">{cur ? cur.name : t('expertise.skillsLabel')}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <p className="expertise-hint mt-7 flex items-center justify-center gap-2 text-sm text-muted" data-done={touched} aria-hidden={touched}>
          <MousePointerClick className="size-4 text-accent" aria-hidden /><span className="hint-click">{t('expertise.hint')}</span><span className="hint-tap">{t('expertise.hintTap')}</span>
        </p>
        </div>

        {/* legend: one row per area, the open one shows its skills + a quote */}
        <div>
          <p className="mb-4 font-mono text-xs tracking-widest text-muted">{total} {t('expertise.skillsLabel')} · {n} {t('expertise.areasLabel')}</p>
          <ul className="space-y-3">
            {stages.map((g, i) => {
              const quote = t('expertise.quote.' + g.group, { defaultValue: '' })
              return (
                <li key={g.group} className="legend glass rounded-2xl" data-on={active === i} style={{ '--c': `var(--seg${seg(i)})`, '--on': `var(--on-seg${seg(i)})` }}>
                  <button onClick={() => toggle(i)} aria-expanded={active === i} className="flex w-full items-center gap-4 p-4 text-start sm:p-5">
                    <span className="legend-dot" aria-hidden><g.Icon className="size-5" strokeWidth={2} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg">{g.name}</span>
                      <span className="block font-mono text-xs text-muted">{g.items.length} {t('expertise.items')}</span>
                    </span>
                    <span className="legend-chev" aria-hidden><ChevronDown className="size-5" /></span>
                  </button>
                  <AnimatePresence initial={false}>
                    {active === i && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden">
                        <ul className="flex flex-wrap gap-2 px-4 sm:px-5">
                          {g.items.map((it, k) => (
                            <motion.li key={it.name} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.1 + k * 0.05 }}>
                              <span dir="ltr" tabIndex={0} className="chip" data-status={it.status}><i aria-hidden />{it.name}</span>
                            </motion.li>
                          ))}
                        </ul>
                        {quote && <Quote className="mx-4 mb-5 mt-5 sm:mx-5">{quote}</Quote>}
                        {!quote && <div className="pb-5" />}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              )
            })}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-base text-text sm:text-lg" aria-label="legend">
            {['done', 'basic', 'learning'].map((s) => <li key={s} className="flex items-center gap-2.5"><span className="chip-key" data-status={s} aria-hidden />{t('expertise.status.' + s)}</li>)}
          </ul>
        </div>
      </div>
    </Section>
  )
}
