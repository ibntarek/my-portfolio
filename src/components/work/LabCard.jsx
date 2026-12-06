import { motion } from 'motion/react'
import PlatformIcon from '../ui/PlatformIcon'
import { rise } from './rise'

// One platform / certification card (labs + certifications). Data: content/labs.js, content/certifications.js
// Information only (cards are not links). Same structure for every card: icon tile · title · status + progress chips.
export default function LabCard({ item: l, index, t, lang }) {
  return (
    <motion.li {...rise(index)} className="flex">
      <div data-dim={l.dim ? 'true' : undefined} className="lab-card glass flex w-full flex-col gap-4 rounded-2xl p-5">
        <div className="flex items-center gap-4">
          <span className="lab-ico grid size-14 shrink-0 place-items-center rounded-xl"><PlatformIcon name={l.icon} className="size-8" /></span>
          <span dir="ltr" className="min-w-0 flex-1 text-start font-display text-lg font-semibold leading-snug">{l.title}</span>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-2">
          <span className="status-pill whitespace-nowrap" data-s={l.status}><i aria-hidden />{t('labs.' + l.status)}</span>
          {l.stats?.map((s) => {
            const label = typeof s.label === 'string' ? s.label : s.label[lang] || s.label.en
            return (
              <span key={label} className="stat-chip" title={s.total ? `${s.done}/${s.total}` : undefined}>
                <span>{label}</span><b dir="ltr">{s.total ? `${s.done}/${s.total}` : s.done}</b>
                {s.total ? <i aria-hidden style={{ '--p': `${Math.round((s.done / s.total) * 100)}%` }} /> : null}
              </span>
            )
          })}
        </div>
      </div>
    </motion.li>
  )
}
