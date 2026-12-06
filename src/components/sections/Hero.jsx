import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { markReady, useIntroDone, useTyped } from '../../lib/intro'
import { ArrowDown, Send } from 'lucide-react'
import site from '../../content/site'
import WhoAmI from '../ui/WhoAmI'
import SafeBoundary from '../ui/SafeBoundary'
import logo from '../../assets/logo-3d.webp'
import Taglines from '../ui/Taglines'

const ShieldScene = lazy(() => import('../three/ShieldScene'))
// only skills marked 'practiced' in content/skills.js
const items = ['LINUX', 'PYTHON', 'BURP SUITE', 'SQL INJECTION', 'BROKEN ACCESS CONTROL', 'HTTP & WEB', 'TLS / HTTPS', 'GIT & GITHUB']

export default function Hero() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ar' ? 'ar' : 'en'
  const typed = useTyped()   // the 3D scene starts loading only after the intro has typed the name
  const go = useIntroDone() // entrance plays once the intro screen has lifted
  const goto = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }
  return (
    <section id="home" className="hero-surface relative flex min-h-screen flex-col overflow-hidden pt-24 md:pt-28">
      <div className="hero-grid" aria-hidden />
      <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-6 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative z-10">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={go ? { opacity: 1, y: 0 } : {}}><WhoAmI /></motion.div>
          <h1 className="font-heading text-[clamp(4rem,12.5vw,10.5rem)] uppercase leading-[0.88] rtl:text-[clamp(2.8rem,7.2vw,6.25rem)] rtl:leading-[1.16]">
            <motion.span className="block" initial={{ opacity: 0, y: 60 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7 }}>{t('hero.hello')}</motion.span>
            <motion.span className="gradient-name" initial={{ opacity: 0, y: 60 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, delay: 0.12 }}>{t('hero.name')}</motion.span>
          </h1>
          <motion.div initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : {}} transition={{ delay: 0.5 }}><Taglines key={lang} lines={site.taglines[lang]} rtl={lang === 'ar'} /></motion.div>
          <motion.p initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : {}} transition={{ delay: 0.6 }} className="mt-3 max-w-xl text-lg text-muted">{t('hero.sub')}</motion.p>
          <motion.div initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : {}} transition={{ delay: 0.75 }} className="mt-8 flex flex-wrap gap-4">
            <a href="#work" onClick={goto('work')} className="btn btn-primary">{t('hero.work')}<ArrowDown className="btn-ico btn-ico--down size-4" aria-hidden /></a>
            <a href="#contact" onClick={goto('contact')} className="btn btn-ghost">{t('hero.contact')}<Send className="btn-ico btn-ico--out size-4" aria-hidden /></a>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={go ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 0.9, delay: 0.2 }} className="relative aspect-square w-[min(86vw,540px)] justify-self-center">
          <div className="hero-glow absolute inset-[10%] rounded-full opacity-50 blur-3xl" aria-hidden />
          <svg className="hero-rings" viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r="47" /><circle cx="50" cy="50" r="39" className="hero-ring--dash" /><circle cx="50" cy="50" r="31" /></svg>
          <div className="relative size-full">
            <SafeBoundary onError={() => markReady('hero3d')} fallback={<img src={logo} alt="" className="mx-auto size-1/2 object-contain" />}>
              {typed && <Suspense fallback={null}><ShieldScene /></Suspense>}
            </SafeBoundary>
          </div>
        </motion.div>
      </div>
      <a href="#about" onClick={goto('about')} aria-label="Scroll" className="scroll-cue hidden sm:flex"><span /></a>
      <div dir="ltr" className="marquee mt-8 overflow-hidden py-3">
        <div className="flex w-max animate-marq gap-10 font-mono text-xs tracking-[0.3em] text-muted">
          {[...items, ...items, ...items, ...items].map((x, i) => <span key={i}>{x} <span className="text-accent">✦</span></span>)}
        </div>
      </div>
    </section>
  )
}
