import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowDownUp, ArrowLeft, Search, X } from 'lucide-react'
import PostCard from '../components/work/PostCard'
import CategoryFilter from '../components/blog/CategoryFilter'
import { posts, CATEGORIES, TYPES, catOf } from '../lib/blog'

const PAGE = 9

// /blog — every writeup, newest first.
// Filters: Category dropdown → (under Vulnerabilities) a row of vulnerability types → search → sort.
// Everything lives in the URL (?cat=vulns&type=sqli&q=union) so a filtered list can be shared.
export default function Blog() {
  const { t } = useTranslation()
  const [sp, setSp] = useSearchParams()
  const cat = CATEGORIES.includes(sp.get('cat')) ? sp.get('cat') : 'all'
  const type = cat === 'vulns' && TYPES.some((x) => x.id === sp.get('type')) ? sp.get('type') : ''
  const q = sp.get('q') || ''
  const [oldest, setOldest] = useState(false)
  const [shown, setShown] = useState(PAGE)

  useEffect(() => { document.title = t('blog.title') + ' — Zead Ibn Tarek' }, [t])
  useEffect(() => setShown(PAGE), [cat, type, q, oldest])
  const set = (obj) => setSp((p) => { const n = new URLSearchParams(p); Object.entries(obj).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); return n }, { replace: true })

  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c, posts.filter((p) => catOf(p) === c).length])), [])
  const typeCounts = useMemo(() => Object.fromEntries(TYPES.map((x) => [x.id, posts.filter((p) => p.category === 'vulns' && p.type === x.id).length])), [])
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const f = posts.filter((p) => (cat === 'all' || catOf(p) === cat) && (!type || p.type === type) && (!needle || [p.title, p.summary, ...(p.tags || [])].join(' ').toLowerCase().includes(needle)))
    return oldest ? [...f].reverse() : f
  }, [cat, type, q, oldest])

  const typeLabel = (x) => x.label || t('blog.other')
  const active = cat !== 'all' || q
  const Chip = ({ children, onClear, label }) => <span className="active-chip">{children}<button type="button" onClick={onClear} aria-label={label}><X className="size-3" /></button></span>

  return (
    <main id="main" tabIndex={-1} className="mx-auto min-h-[70vh] max-w-7xl px-4 pb-24 pt-28 sm:px-6 md:pt-36">
      <Link to="/" className="-mt-3 mb-5 inline-flex items-center gap-2 py-3 text-sm font-semibold text-primary"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />{t('blog.home')}</Link>
      <header className="mb-4">
        <h1 className="font-heading text-5xl uppercase leading-none md:text-7xl rtl:leading-tight">{t('blog.title')}<span className="text-accent">.</span></h1>
      </header>
      <p className="mb-8 max-w-2xl text-lg text-muted">{t('blog.intro')}</p>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <CategoryFilter cat={cat} counts={counts} total={posts.length} onPick={(c) => set({ cat: c === 'all' ? '' : c, type: '' })} />
        <label className="search-box">
          <Search className="size-4 text-muted" aria-hidden />
          <input type="search" value={q} onChange={(e) => set({ q: e.target.value })} placeholder={t('blog.search')} aria-label={t('blog.search')} />
        </label>
        <button type="button" onClick={() => setOldest((v) => !v)} className="filter-chip" aria-label={t('blog.sort')}><ArrowDownUp className="size-4" aria-hidden />{oldest ? t('blog.oldest') : t('blog.newest')}</button>
      </div>

      {cat === 'vulns' && (
        <div role="group" aria-label={t('blog.type')} className="mb-4 flex flex-wrap items-center gap-2">
          <button type="button" className="type-chip" aria-pressed={!type} onClick={() => set({ type: '' })}>{t('blog.allTypes')}</button>
          {TYPES.map((x) => <button key={x.id} type="button" className="type-chip" aria-pressed={type === x.id} data-empty={typeCounts[x.id] === 0 ? 'true' : undefined} onClick={() => set({ type: x.id })}>{typeLabel(x)} <span className="font-mono text-[10px] opacity-60">{typeCounts[x.id]}</span></button>)}
        </div>
      )}

      {active && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {cat !== 'all' && <Chip label={t('blog.clear')} onClear={() => set({ cat: '', type: '' })}>{t('cat.' + cat)}</Chip>}
          {type && <Chip label={t('blog.clear')} onClear={() => set({ type: '' })}>{typeLabel(TYPES.find((x) => x.id === type))}</Chip>}
          {q && <Chip label={t('blog.clear')} onClear={() => set({ q: '' })}>“{q}”</Chip>}
          <button type="button" className="text-sm font-semibold text-primary underline-offset-4 hover:underline" onClick={() => set({ cat: '', type: '', q: '' })}>{t('blog.clearAll')}</button>
        </div>
      )}

      {list.length === 0 ? (
        <p className="glass rounded-2xl p-8 text-center text-muted">{posts.length === 0 ? t('work.empty') : t('blog.none')}</p>
      ) : (
        <>
          <p role="status" className="mb-4 font-mono text-xs text-muted">{list.length} {t('blog.count')}</p>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{list.slice(0, shown).map((p, i) => <PostCard key={p.slug} post={p} index={i % PAGE} />)}</div>
          {list.length > shown && <div className="mt-10 text-center"><button type="button" onClick={() => setShown((n) => n + PAGE)} className="btn btn-ghost">{t('blog.more')}</button></div>}
        </>
      )}
    </main>
  )
}
