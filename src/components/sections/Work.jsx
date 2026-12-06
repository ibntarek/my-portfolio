import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import Section from '../ui/Section'
import Quote from '../ui/Quote'
import SafeBoundary from '../ui/SafeBoundary'
import ProjectCard from '../work/ProjectCard'
import LabCard from '../work/LabCard'
import PostCard from '../work/PostCard'
import projects from '../../content/projects'
import labs from '../../content/labs'
import certs from '../../content/certifications'
import { posts } from '../../lib/blog'
import { firstTime } from '../../lib/firstView'
import { useIntroDone, useTyped } from '../../lib/intro'

const WorkScene = lazy(() => import('../three/WorkScene'))
const TABS = ['projects', 'labs', 'certs', 'writeups']   // order of the 3D tiles and the tabs

// Work: a 3D category ring on top, tabs + the chosen category's content below.
// First time the section scrolls into view, the ring rises in and the tabs follow one by one.
export default function Work() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ar' ? 'ar' : 'en'
  const [tab, setTab] = useState('projects')
  const [scene, setScene] = useState(true)    // false when WebGL is unavailable → tabs only
  const [intro] = useState(() => firstTime('work'))
  const tabs = useRef([])
  // the 3D ring starts only after the intro typed the name AND the section is close (scroll within ~1 screen): it never competes with the first screen
  const typed = useTyped()
  const opened = useIntroDone()
  const holder = useRef(null)
  const [go3d, setGo3d] = useState(false)
  useEffect(() => {
    // build the 3D ring while the page is idle, a moment after it opened and BEFORE you scroll, so scrolling never stalls on it;
    // if you scroll very fast to Work, it starts when the section is close
    if (!typed || !opened || go3d) return
    const el = holder.current
    const start = () => setGo3d(true)
    const t = setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 3000 }) : start()), 1500)
    const io = el && new IntersectionObserver(([e]) => { if (e.isIntersecting) start() }, { rootMargin: '250px 0px' })
    io?.observe(el)
    return () => { clearTimeout(t); io?.disconnect() }
  }, [typed, opened, go3d])

  const labList = (items) => <ul className="grid auto-rows-fr gap-4 md:grid-cols-2">{items.map((l, i) => <LabCard key={l.title} item={l} index={i} t={t} lang={lang} />)}</ul>
  const panel = {
    projects: <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{projects.map((p, i) => <ProjectCard key={p.title} project={p} index={i} t={t} lang={lang} />)}</div>,
    labs: labList(labs),
    certs: <><Quote className="mb-6">{t('work.quoteCerts')}</Quote>{labList(certs)}</>,
    writeups: posts.length === 0 ? <p className="text-muted">{t('work.empty')}</p> : (
      <>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{posts.slice(0, 3).map((p, i) => <PostCard key={p.slug} post={p} index={i} />)}</div>
        <div className="mt-8 text-center"><Link to="/blog" className="btn btn-ghost">{t('work.allPosts')}<ArrowRight className="btn-ico size-4 rtl:-scale-x-100" aria-hidden /></Link></div>
      </>
    ),
  }

  // arrow keys move between tabs (Home / End jump to the first / last)
  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]   // the tab row keeps the same left-to-right order in Arabic
    let i = TABS.indexOf(tab)
    if (step) i = (i + step + TABS.length) % TABS.length
    else if (e.key === 'Home') i = 0
    else if (e.key === 'End') i = TABS.length - 1
    else return
    e.preventDefault(); setTab(TABS[i]); tabs.current[i]?.focus()
  }

  const layers = TABS.map((id) => ({ id, label: t('work.' + id) }))
  return (
    <Section id="work" title={t('work.title')}>
      {scene && (
        <motion.div ref={holder} className="relative mx-auto mb-8 h-[300px] w-full sm:h-[340px] lg:h-[380px]"
          {...(intro ? { initial: { opacity: 0, y: 70, scale: 0.9 }, whileInView: { opacity: 1, y: 0, scale: 1 }, viewport: { once: true, margin: '-120px' }, transition: { duration: 0.9, ease: [0.2, 0.8, 0.2, 1] } } : {})}>
          <SafeBoundary onError={() => setScene(false)}>
            {go3d && <Suspense fallback={null}><WorkScene layers={layers} active={tab} onPick={setTab} onFail={() => setScene(false)} /></Suspense>}
          </SafeBoundary>
        </motion.div>
      )}
      <div role="tablist" dir="ltr" aria-label={t('work.title')} onKeyDown={onKey} className="no-scrollbar -mx-4 mb-8 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:justify-center lg:overflow-visible lg:px-0">
        {TABS.map((id, i) => (
          <motion.button key={id} ref={(el) => (tabs.current[i] = el)} role="tab" id={`tab-${id}`} aria-controls="work-panel" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}
            {...(intro ? { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.5, delay: 0.35 + i * 0.09 } } : {})}
            className={`relative shrink-0 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors active:scale-95 xl:px-5 ${tab === id ? 'border-transparent text-on-primary shadow-[0_10px_24px_-12px_var(--accent)]' : 'border-line bg-[var(--glass)] text-text hover:border-accent hover:text-primary'}`}>
            {tab === id && <motion.span layoutId="work-tab" className="absolute inset-0 -z-0 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative">{t('work.' + id)}</span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} id="work-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {panel[tab]}
        </motion.div>
      </AnimatePresence>
    </Section>
  )
}
