import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Clock, FileText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import PlatformIcon from '../ui/PlatformIcon'
import { dateText, PLATFORMS, catOf } from '../../lib/blog'
import { rise } from './rise'

// Writeup / article card — same card on the Blog page and in Work (posts live in content/blog/*.md).
// Only the "Read" button opens the article; the card itself is not a link.
export default function PostCard({ post: p, index = 0 }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ar' ? 'ar' : 'en'
  const plat = p.platform && PLATFORMS[p.platform]
  return (
    <motion.article {...rise(index)} className="post-card glass flex h-full flex-col rounded-2xl p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-line text-primary"><FileText className="size-6" aria-hidden /></span>
        <div className="flex min-w-0 flex-col items-end gap-2">
          {p.category && <span className="cat-badge">{t('cat.' + catOf(p))}</span>}
          {plat && <span dir="ltr" className="flex items-center gap-1.5 font-mono text-[11px] text-muted"><PlatformIcon name={p.platform} className="size-4" />{plat}</span>}
        </div>
      </div>
      <h3 dir="auto" className="mt-5 font-display text-xl leading-snug">{p.title}</h3>
      {p.summary && <p dir="auto" className="mt-2 line-clamp-2 text-muted">{p.summary}</p>}
      <div className="mt-auto flex items-center gap-4 pt-5 font-mono text-xs text-muted">
        <time dateTime={p.date}>{dateText(p.date, lang)}</time>
        <span className="flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{p.min} {t('blog.min')}</span>
        {p.difficulty && <span className="ms-auto rounded-full border border-line px-2 py-0.5">{p.difficulty}</span>}
      </div>
      <div className="pt-4"><Link to={`/blog/${p.slug}`} className="read-btn" aria-label={`${t('blog.read')}: ${p.title}`}>{t('blog.read')}<ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden /></Link></div>
    </motion.article>
  )
}
