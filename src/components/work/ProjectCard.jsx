import { motion } from 'motion/react'
import { ArrowUpRight, BookMarked, FileText, ShieldCheck } from 'lucide-react'
import TiltCard from '../ui/TiltCard'
import { rise } from './rise'

const ICON = { writeups: FileText, method: BookMarked, tool: ShieldCheck }

// One project (see content/projects.js). Tilts toward the pointer on desktop.
export default function ProjectCard({ project: p, index, t, lang }) {
  const Icon = ICON[p.icon] || FileText
  const points = p.points?.[lang] || p.points?.en || []
  return (
    <motion.div {...rise(index)} className="h-full">
      <TiltCard as="a" href={p.url} target="_blank" rel="noopener noreferrer" className="glass group flex h-full flex-col rounded-2xl p-6 md:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="grid size-12 place-items-center rounded-xl border border-line text-primary"><Icon className="size-6" aria-hidden /></span>
          <span className="status-pill" data-s={p.status}><i aria-hidden />{t('status.' + p.status)}</span>
        </div>
        <h3 dir="ltr" className="mt-5 text-start font-display text-2xl">{p.title}</h3>
        <p className="mt-3 text-muted">{p.desc[lang] || p.desc.en}</p>
        {points.length > 0 && <ul className="mt-4 grid gap-1.5 text-sm">{points.map((x) => <li key={x} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />{x}</li>)}</ul>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div className="flex flex-wrap gap-2">{p.tags.map((x) => <span key={x} dir="ltr" className="rounded-full border border-line px-3 py-1 font-mono text-xs text-primary">{x}</span>)}</div>
          <ArrowUpRight className="size-5 shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent rtl:-scale-x-100" aria-hidden />
        </div>
      </TiltCard>
    </motion.div>
  )
}
