import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import site from '../../content/site'

const mode = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

// Owner mode: open any post with ?owner=1 to see Giscus with its full, unmodified interface (sort, preview, reply counts…).
// It is remembered in this browser; ?owner=0 turns it off. It only changes the look: permissions come from GitHub.
function ownerMode() {
  try {
    const q = new URLSearchParams(location.search).get('owner')
    if (q === '1') localStorage.setItem('owner', '1')
    if (q === '0') localStorage.removeItem('owner')
    return localStorage.getItem('owner') === '1'
  } catch { return false }
}

// The site-styled theme is a CSS file on this site (public/giscus/*.css); it only exists on the published HTTPS site.
const themeFor = (m, owner) => (owner || location.protocol !== 'https:' ? m : `${location.origin}/giscus/${m}.css`)

// Reactions + comments through Giscus (GitHub Discussions). Visitors sign in with GitHub, so you can see who reacted.
export default function Giscus() {
  const { t, i18n } = useTranslation()
  const box = useRef(null)
  const [count, setCount] = useState(null)
  const g = site.giscus
  const on = !!(g.repo && g.repoId && g.categoryId)
  const owner = ownerMode()

  useEffect(() => {
    if (!on || !box.current) return
    const el = box.current
    el.innerHTML = ''
    const s = document.createElement('script')
    s.src = 'https://giscus.app/client.js'
    s.async = true; s.crossOrigin = 'anonymous'
    Object.entries({ repo: g.repo, 'repo-id': g.repoId, category: g.category, 'category-id': g.categoryId, mapping: 'pathname', strict: '0', 'reactions-enabled': '1', 'emit-metadata': '1', 'input-position': 'bottom', theme: themeFor(mode(), owner), lang: i18n.language === 'ar' ? 'ar' : 'en', loading: 'lazy' })
      .forEach(([k, v]) => s.setAttribute('data-' + k, v))
    el.appendChild(s)
    // comment count (for our own heading) arrives as a message from the giscus frame
    const onMsg = (e) => { if (e.origin === 'https://giscus.app') { const d = e.data?.giscus?.discussion; if (d) setCount(d.totalCommentCount) } }
    addEventListener('message', onMsg)
    // follow the site's light / dark switch
    const mo = new MutationObserver(() => document.querySelector('iframe.giscus-frame')?.contentWindow?.postMessage({ giscus: { setConfig: { theme: themeFor(mode(), owner) } } }, 'https://giscus.app'))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => { mo.disconnect(); removeEventListener('message', onMsg) }
  }, [on, i18n.language])   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section aria-label={t('blog.discuss')} className="mt-14 border-t border-line pt-8">
      <h2 className="mb-4 font-display text-xl">{t('blog.discuss')}{count > 0 && <span className="ms-2 text-base font-normal text-muted">· {count} {t('blog.comments')}</span>}</h2>
      {on ? (
        <div className="min-h-[340px]">
          <div ref={box} dir="ltr" />
          <p className="mt-3 text-xs text-muted">{t('blog.powered')} <a href="https://giscus.app" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">giscus</a></p>
        </div>
      ) : <p className="glass rounded-xl p-4 text-sm text-muted">{t('blog.soon')}</p>}
    </section>
  )
}
