import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, ChevronDown, ListFilter } from 'lucide-react'
import { CATEGORIES } from '../../lib/blog'

// "Category ▾" dropdown (the pattern big blogs use): desktop = small popover, mobile = bottom sheet.
// Keyboard: Enter/Space/↓ opens, ↑/↓ move, Enter selects, Esc closes and returns focus to the button.
export default function CategoryFilter({ cat, counts, total, onPick }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const btn = useRef(null), pop = useRef(null)
  const items = ['all', ...CATEGORIES]
  const label = cat === 'all' ? t('blog.all') : t('cat.' + cat)

  useEffect(() => {
    if (!open) return
    const first = pop.current?.querySelector('[aria-selected="true"]') || pop.current?.querySelector('[role=option]')
    first?.focus()
    const out = (e) => { if (!pop.current?.contains(e.target) && !btn.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }
    document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc) }
  }, [open])

  const move = (e) => {
    const k = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!k) return
    e.preventDefault()
    const o = [...pop.current.querySelectorAll('[role=option]')], i = o.indexOf(document.activeElement)
    o[(i + k + o.length) % o.length]?.focus()
  }

  return (
    <div className="relative">
      <button ref={btn} type="button" className="cat-btn" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true) } }}>
        <ListFilter className="size-4" aria-hidden />
        <span>{t('blog.category')}: <b>{label}</b></span>
        <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <>
          <div className="cat-scrim" aria-hidden onClick={() => setOpen(false)} />
          <div ref={pop} role="listbox" aria-label={t('blog.category')} className="cat-pop" onKeyDown={move}>
            {items.map((c) => {
              const n = c === 'all' ? total : counts[c]
              return (
                <button key={c} type="button" role="option" aria-selected={cat === c} data-empty={n === 0 ? 'true' : undefined} className="cat-opt"
                  onClick={() => { onPick(c); setOpen(false); btn.current?.focus() }}>
                  <span className="flex items-center gap-2">{cat === c ? <Check className="size-4 text-primary" aria-hidden /> : <span className="size-4" />}{c === 'all' ? t('blog.all') : t('cat.' + c)}</span>
                  <b>{n}</b>
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
