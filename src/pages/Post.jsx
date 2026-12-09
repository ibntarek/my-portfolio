import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Markdown from 'react-markdown'
import { ArrowLeft, Check, Clock, Link2 } from 'lucide-react'
import { posts, loadBody, dateText, PLATFORMS, catOf } from '../lib/blog'
import PlatformIcon from '../components/ui/PlatformIcon'
import Giscus from '../components/blog/Giscus'
import { copyText } from '../lib/contact'

// /blog/:slug — one article. Text is loaded on demand; the header strip is the same for every writeup.
export default function Post() {
  const { slug } = useParams()
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ar' ? 'ar' : 'en'
  const p = posts.find((x) => x.slug === slug)
  const [body, setBody] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => { setBody(null); loadBody(slug).then(setBody) }, [slug])
  useEffect(() => { if (p) document.title = p.title + ' — Zead Ibn Tarek' }, [p])

  const url = typeof location !== 'undefined' ? location.href : ''
  const share = () => copyText(url).then((ok) => { if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1800) } })

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 pb-24 pt-32 sm:px-6">
      <Link to="/blog" className="-my-3 inline-flex items-center gap-2 py-3 text-sm text-primary"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />{t('blog.back')}</Link>
      {p ? (
        <article dir={p.lang === 'ar' ? 'rtl' : 'ltr'} lang={p.lang === 'ar' ? 'ar' : 'en'} className="mt-6">
          <div className="flex flex-wrap items-center gap-3">
            {p.category && <Link to={`/blog?cat=${catOf(p)}`} className="cat-badge">{t('cat.' + catOf(p))}</Link>}
            {p.platform && PLATFORMS[p.platform] && <span dir="ltr" className="flex items-center gap-1.5 font-mono text-xs text-muted"><PlatformIcon name={p.platform} className="size-4" />{PLATFORMS[p.platform]}</span>}
            {p.difficulty && <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-xs text-muted">{p.difficulty}</span>}
          </div>
          <h1 className="mt-4 font-display text-3xl leading-tight md:text-5xl">{p.title}</h1>
          {p.subtitle && <p dir="ltr" className="mt-3 font-mono text-sm text-muted" style={{ textAlign: p.lang === 'ar' ? 'right' : 'left' }}>{p.subtitle}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-muted">
            <time dir="ltr" dateTime={p.date}>{dateText(p.date, lang)}</time>
            <span dir={lang === 'ar' ? 'rtl' : 'ltr'} className="flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{p.min} {t('blog.min')}</span>
            {p.tags?.length > 0 && <span dir="ltr">{p.tags.map((x) => '#' + x).join(' ')}</span>}
          </div>
          {p.summary && <p className="mt-6 border-s-2 border-accent ps-4 text-lg text-muted">{p.summary}</p>}
          <div className="prose-post mt-8">
            {body === null ? <div className="space-y-3" aria-busy="true">{[90, 100, 75, 95].map((w, i) => <div key={i} className="h-4 animate-pulse rounded bg-[var(--ln)]" style={{ width: w + '%' }} />)}</div>
              : <Markdown components={{ a: (props) => <a {...props} target={/^https?:/.test(props.href || '') ? '_blank' : undefined} rel="noopener noreferrer" />, img: (props) => <img {...props} loading="lazy" decoding="async" />, table: (props) => <div className="overflow-x-auto"><table {...props} /></div> }}>{body}</Markdown>}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-6">
            <button type="button" className="filter-chip" onClick={share}>{copied ? <Check className="size-4" aria-hidden /> : <Link2 className="size-4" aria-hidden />}{copied ? t('contact.copied') : t('blog.copyLink')}</button>
          </div>
          <Giscus />
        </article>
      ) : <p className="mt-10 text-muted">404 — <Link to="/blog" className="text-primary">{t('blog.back')}</Link></p>}
    </main>
  )
}
