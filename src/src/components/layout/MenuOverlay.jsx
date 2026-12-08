import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import { GitHubIcon, LinkedInIcon, MailIcon } from '../ui/icons'
import site from '../../content/site'
import { gmailCompose } from '../../lib/contact'
import menuArt from '../../assets/menu-d.webp'
import menuArtM from '../../assets/menu-m.webp'
import { useMedia } from '../../lib/useMedia'

const ids = ['home', 'about', 'expertise', 'work', 'blog', 'contact']

const socials = () => {
  const l = site.links
  return [
    { name: 'GitHub', Icon: GitHubIcon, href: l.github },
    { name: 'LinkedIn', Icon: LinkedInIcon, href: l.linkedin },
    { name: 'Mail', Icon: MailIcon, href: l.email && gmailCompose(l.email) },
  ]
}

export default function MenuOverlay({ open, go, onClose }) {
  const { t, i18n } = useTranslation()
  const [hov, setHov] = useState(0)
  const { pathname } = useLocation()
  const ar = i18n.language === 'ar'
  const wide = useMedia('(min-width: 1024px)')   // only the picture that is actually shown gets loaded
  const swipe = useRef(null)

  const dlg = useRef(null)
  // keyboard: focus moves into the menu, Tab cycles inside it, focus returns to the menu button when it closes
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const t = setTimeout(() => dlg.current?.querySelector('.menu-link')?.focus({ preventScroll: true }), 350)
    const trap = (e) => {
      if (e.key !== 'Tab' || !dlg.current) return
      const f = [...dlg.current.querySelectorAll('button:not([disabled]), a[href]')]
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    addEventListener('keydown', trap)
    return () => { clearTimeout(t); removeEventListener('keydown', trap); prev?.focus?.({ preventScroll: true }) }
  }, [open])
  // opening on the blog → start at Blog. On touch screens (no hover to move the dot) start at the section the visitor is reading.
  useEffect(() => {
    if (!open) return
    if (pathname.startsWith('/blog')) return setHov(4)
    if (!matchMedia('(hover: none)').matches) return
    let cur = 0
    ids.forEach((id, i) => {
      const el = id !== 'home' && id !== 'blog' && document.getElementById(id)
      if (el && el.getBoundingClientRect().top <= innerHeight * 0.4) cur = i
    })
    setHov(cur)
  }, [open])   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {open && (
        <motion.div ref={dlg} role="dialog" aria-modal="true" aria-label={t('nav.menu')}
          onTouchStart={(e) => { const p = e.touches[0]; swipe.current = { x: p.clientX, y: p.clientY } }}
          onTouchEnd={(e) => {   // a clear vertical swipe closes the menu
            const s = swipe.current; swipe.current = null; if (!s) return
            const p = e.changedTouches[0], dx = p.clientX - s.x, dy = p.clientY - s.y
            if (Math.abs(dy) > 90 && Math.abs(dy) > Math.abs(dx) * 1.6) onClose?.()
          }}
          className="fixed inset-0 z-[60] flex flex-col overflow-hidden">
          {/* the coloured circle that opens / closes the menu is a plain solid sheet (cheap to animate); the content only fades */}
          <motion.div aria-hidden className="absolute inset-0 bg-bg"
            initial={{ clipPath: `circle(0% at ${ar ? 8 : 92}% 4%)` }} animate={{ clipPath: `circle(150% at ${ar ? 8 : 92}% 4%)` }} exit={{ clipPath: `circle(0% at ${ar ? 8 : 92}% 4%)` }}
            transition={{ duration: 0.55, ease: [0.7, 0, 0.2, 1] }} />
          <motion.div className="relative flex min-h-0 flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.2, delay: 0.08 } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
          {/* one picture for every link (robot and human). On large screens its height follows the block of menu words, slightly taller and higher */}
          {wide && <div className="menu-art pointer-events-none absolute inset-0" aria-hidden>
            <motion.img src={menuArt} alt="" width="1500" height="844"
              initial={{ opacity: 0, x: ar ? -90 : 90 }} animate={{ opacity: 1, x: 0, y: `${(hov - 2.5) * 0.8}vh` }} exit={{ opacity: 0, x: ar ? -60 : 60 }}
              transition={{ opacity: { duration: 0.5, delay: 0.25 }, x: { duration: 0.6, delay: 0.25, ease: [0.2, 0.8, 0.2, 1] }, y: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] } }}
              className="menu-art__img rtl:-scale-x-100" />
          </div>}

          {/* same container + side padding as the header, so words start under the logo */}
          <div className="relative mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col px-4 pb-5 pt-24 sm:px-6 sm:pb-8 sm:pt-28">
            <div className="menu-words flex items-center lg:flex-1">
              <ul className="menu-list relative">
                <span className="menu-dot" style={{ transform: `translateY(calc(var(--row) * ${hov}))` }} aria-hidden />
                {ids.map((id, i) => (
                  <motion.li key={id} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.3 + i * 0.06, ease: [0.2, 0.8, 0.2, 1] }}>
                    <button onClick={() => go(id)} onMouseEnter={() => setHov(i)} onFocus={() => setHov(i)} onPointerDown={() => setHov(i)}
                      data-active={hov === i} className="menu-link font-heading uppercase">
                      <span className="menu-label">
                        <span className="menu-label__base">{t('nav.' + id)}</span>
                        <span className="menu-label__fill" aria-hidden>{t('nav.' + id)}</span>
                      </span>
                      <sup className="menu-num">0{i + 1}</sup>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* phones and tablets: the picture sits between the words and the icons, so it can never cover a word */}
            {!wide && <div className="menu-art-m pointer-events-none relative" aria-hidden>
              <motion.img src={menuArtM} alt="" width="1000" height="563"
                initial={{ opacity: 0, x: ar ? -50 : 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: ar ? -40 : 40 }}
                transition={{ opacity: { duration: 0.5, delay: 0.25 }, x: { duration: 0.6, delay: 0.25, ease: [0.2, 0.8, 0.2, 1] } }}
                className="menu-art-m__img rtl:-scale-x-100" />
            </div>}

            <div className="relative flex items-end justify-between gap-4">
              <div className="flex items-center gap-5 sm:gap-7">
                {socials().map(({ name, Icon, href }) => {
                  const on = !!href
                  return (
                    <a key={name} aria-label={name} title={on ? name : `${name} — soon`} aria-disabled={!on}
                      {...(on ? { href, target: '_blank', rel: 'noopener noreferrer' } : { role: 'link', tabIndex: -1 })}
                      className={`social ${on ? '' : 'social--off'}`}><Icon className="size-6 sm:size-7" /></a>
                  )
                })}
              </div>
              <p dir="ltr" className="text-end font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:text-xs">{site.portfolioLabel}</p>
            </div>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
