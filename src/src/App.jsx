import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import Lenis from 'lenis'
import { useTranslation } from 'react-i18next'
import Header from './components/layout/Header'
import Cursor from './components/ui/Cursor'
import Footer from './components/layout/Footer'
import Preloader from './components/ui/Preloader'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import ScrollProgress from './components/ui/ScrollProgress'
import BackToTop from './components/ui/BackToTop'
import { useIntroDone } from './lib/intro'
import { registerLenis } from './lib/scrollLock'
import site from './content/site'
import menuArt from './assets/menu-d.webp'
import menuArtM from './assets/menu-m.webp'

const loadBlog = () => import('./pages/Blog')
const loadPost = () => import('./pages/Post')   // markdown renderer only loads when an article is opened
const Blog = lazy(loadBlog)
const Post = lazy(loadPost)

export default function App() {
  const loc = useLocation()
  const navType = useNavigationType()
  const { t, i18n } = useTranslation()
  const introDone = useIntroDone()
  const isHome = loc.pathname === '/'
  const lenis = useRef(null)
  const saved = useRef({})              // scroll position of each page, used when the browser Back button returns to it
  const prevPath = useRef(loc.pathname)
  // remember where you were on the page you are leaving (read during render, before the DOM changes and the scroll position is lost)
  if (prevPath.current !== loc.pathname) { saved.current[prevPath.current] = window.scrollY; prevPath.current = loc.pathname }
  const [warm, setWarm] = useState(false)
  const homeSeen = useRef(false); if (isHome) homeSeen.current = true
  const homeOn = homeSeen.current || warm   // once built, Home stays mounted (hidden) while you read the blog → returning is instant

  // opening on /blog directly: build Home quietly in the background once the page is idle
  useEffect(() => {
    if (homeOn || !introDone) return
    const id = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => setWarm(true)), 2500)
    return () => clearTimeout(id)
  }, [homeOn, introDone])

  // after the first screen is done: fetch the other pages' code and the menu pictures in the background
  useEffect(() => {
    if (!introDone) return
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300))
    idle(() => {
      loadBlog(); loadPost()
      const i = new Image(); i.src = matchMedia('(min-width: 1024px)').matches ? menuArt : menuArtM; i.decode?.().catch(() => {})
    })
  }, [introDone])

  // new page → top; browser Back/Forward → where you were
  useEffect(() => {
    const path = loc.pathname
    const y = navType === 'POP' ? saved.current[path] ?? 0 : 0
    const go = () => { lenis.current?.scrollTo(y, { immediate: true, force: true }); scrollTo({ top: y, behavior: 'instant' }) }
    go()
    const r = requestAnimationFrame(go)
    if (path === '/') document.title = site.title[i18n.language === 'ar' ? 'ar' : 'en']
    return () => cancelAnimationFrame(r)
  }, [loc.pathname])   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const l = new Lenis(); lenis.current = l; registerLenis(l); let id
    const raf = (time) => { l.raf(time); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); l.destroy(); lenis.current = null; registerLenis(null) }
  }, [])

  return (
    <>
      <a href="#main" className="skip-link">{t('nav.skip')}</a>
      <Preloader /><ScrollProgress /><Header /><Cursor /><BackToTop />
      <div id="page-fade">
        {homeOn && (
          <motion.div style={{ display: isHome ? 'block' : 'none' }} initial={false} animate={{ opacity: isHome ? 1 : 0, y: isHome ? 0 : 12 }} transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}>
            <Home active={isHome} />
          </motion.div>
        )}
        <AnimatePresence mode="wait" initial={false}>
          {!isHome && (
            <motion.div key={loc.pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}>
              <Routes location={loc}>
                <Route path="/blog" element={<Suspense fallback={<div className="min-h-[70vh]" />}><Blog /></Suspense>} />
                <Route path="/blog/:slug" element={<Suspense fallback={<div className="min-h-[70vh]" />}><Post /></Suspense>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Footer />
    </>
  )
}
