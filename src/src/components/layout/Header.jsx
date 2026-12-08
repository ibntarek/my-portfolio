import { useEffect, useRef, useState } from 'react'
import { lockScroll } from '../../lib/scrollLock'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import LangToggle from '../ui/LangToggle'
import ThemeToggle from '../ui/ThemeToggle'
import MenuButton from '../ui/MenuButton'
import BlogButton from '../ui/BlogButton'
import MenuOverlay from './MenuOverlay'
import site from '../../content/site'
import logo from '../../assets/logo-3d.webp'

// The header follows the page direction: in Arabic the whole bar mirrors.
// It slides away once the visitor scrolls past the hero (into About) and comes back on scroll-up.
export default function Header() {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)   // left the very top of the page → brand shrinks to the logo
  const [zap, setZap] = useState(false)               // true while the click animation on the brand plays
  const zapTimer = useRef(0)
  const nav = useNavigate()
  const { pathname } = useLocation()
  const lang = i18n.language === 'ar' ? 'ar' : 'en'
  const full = site.name[lang]
  const short = full.split(' ')[0]
  const isHome = pathname === '/'
  const expanded = isHome && !scrolled   // the name shows only at the top of Home; on every other page / further down it is just the logo

  // on Home a tap on the brand plays the "security handshake" animation (and returns to the top); elsewhere it simply goes Home
  const brandClick = (e) => {
    e.preventDefault()
    if (isHome && !zap) {
      setZap(true)
      zapTimer.current = setTimeout(() => setZap(false), 1250)
    }
    go('home')
  }

  // The page jumps to the section while the menu still covers it; closing the menu (circle wipe) then reveals it.
  const go = (id) => {
    if (id === 'blog') { lockScroll(false); nav('/blog'); requestAnimationFrame(() => setOpen(false)); return }
    const jump = () => {
      lockScroll(false)
      const el = id === 'home' ? null : document.getElementById(id)
      scrollTo({ top: el ? el.getBoundingClientRect().top + scrollY : 0, behavior: 'instant' })
      requestAnimationFrame(() => setOpen(false))
    }
    if (pathname === '/') jump()
    else { nav('/'); setTimeout(jump, 700) } // coming from an article: wait for the page transition
  }

  useEffect(() => () => clearTimeout(zapTimer.current), [])
  useEffect(() => { if (!isHome) { clearTimeout(zapTimer.current); setZap(false) } }, [isHome])   // the handshake animation exists on Home only

  useEffect(() => {
    lockScroll(open)
    const k = (e) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [open])

  // Show / hide on scroll. On Home the bar stays until you pass the hero (into About); on every other page (blog, article) it is shown
  // at the very top and slides away as soon as you scroll down a little. In both cases it returns the moment you scroll up.
  // A new page always starts with the bar visible (before, the "hidden" state of the previous page could carry over to the next one).
  useEffect(() => {
    let last = scrollY
    setHidden(false)
    const onScroll = () => {
      const y = scrollY
      const about = isHome ? document.getElementById('about') : null
      const past = isHome ? (about ? about.getBoundingClientRect().top < innerHeight * 0.5 : false) : y > 120
      setScrolled((was) => (was ? y > 40 : y > 90))
      if (y < 8 || !past) setHidden(false)
      else if (y > last + 2) setHidden(true)
      else if (y < last - 2) setHidden(false)
      last = y
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [isHome, pathname])

  const away = hidden && !open
  return (
    <>
      <motion.header inert={away} initial={false} animate={{ y: away ? -110 : 0, opacity: away ? 0 : 1 }} transition={{ duration: 0.45, ease: [0.7, 0, 0.2, 1] }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[70]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pt-3 sm:px-6 sm:pt-4">
          <Link to="/" onClick={brandClick} aria-label={full} data-open={expanded} className="brand ctl pointer-events-auto rounded-full">
            {zap && (
              <span className="brand-fx" aria-hidden>
                <span className="brand-fx__ring" /><span className="brand-fx__ring brand-fx__ring--b" />
                <span className="brand-fx__clip"><span className="brand-fx__beam" /></span>
                <span className="brand-fx__edge" />
              </span>
            )}
            <img src={logo} alt="" className={zap ? 'brand-zap-logo' : ''} />
            <span className="brand-name" aria-hidden>
              <span className="brand-name__in">
                <span className={`brand-name__txt font-display font-bold tracking-tight ${zap ? 'brand-glitch' : ''}`}>
                  <span dir="auto" className="text-base sm:hidden">{short}</span>
                  <span dir="auto" className="hidden sm:inline sm:text-lg md:text-2xl">{full}</span>
                </span>
              </span>
            </span>
          </Link>
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-3">
            <AnimatePresence initial={false}>
              {isHome && !open && (
                <motion.div key="blog" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.2 }}>
                  <BlogButton label={t('nav.blog')} />
                </motion.div>
              )}
            </AnimatePresence>
            <LangToggle />
            <ThemeToggle />
            <MenuButton open={open} onClick={() => setOpen(!open)} label={t('nav.menu')} />
          </div>
        </div>
      </motion.header>
      <MenuOverlay open={open} go={go} onClose={() => setOpen(false)} />
    </>
  )
}
