import { motion } from 'motion/react'
const NUM = { about: '01', expertise: '02', work: '03', contact: '04' }
const TINTED = new Set(['expertise', 'contact']) // every second section sits on a soft band, so each one reads as its own block

export default function Section({ id, title, children }) {
  return (
    <section id={id} className={`relative isolate overflow-hidden ${TINTED.has(id) ? 'section-band' : ''}`}>
      <motion.span aria-hidden className="section-rule" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} />
      <span aria-hidden className={`section-glow ${TINTED.has(id) ? 'section-glow--b' : 'section-glow--a'}`} />
      <span aria-hidden className="section-num">{NUM[id]}</span>
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6 }}>
          <div className="mb-4 flex items-center gap-4">
            <p dir="ltr" className="font-mono text-xs tracking-[0.3em] text-primary">— {NUM[id]} / {id.toUpperCase()}</p>
            <span className="h-px max-w-48 flex-1 bg-gradient-to-r from-line to-transparent rtl:bg-gradient-to-l" />
          </div>
          <h2 className="font-heading mb-12 text-5xl uppercase leading-none md:mb-14 md:text-7xl rtl:leading-tight">{title}<span className="text-accent">.</span></h2>
          {children}
        </motion.div>
      </div>
    </section>
  )
}
