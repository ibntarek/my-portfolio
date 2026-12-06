import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import Section from '../ui/Section'
import photo from '../../assets/about-photo.webp'
import seesaw from '../../assets/about-seesaw.webp'

export default function About() {
  const { t } = useTranslation()
  const rows = [['now', t('about.nowV')], ['next', t('about.nextV')]]
  return (
    <Section id="about" title={t('about.title')}>
      <div className="grid items-center gap-10 md:grid-cols-[minmax(240px,360px)_1fr] lg:gap-16">
        <motion.div className="relative mx-auto w-full max-w-[360px]" initial={{ opacity: 0, y: 36, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}>
          <div className="absolute -inset-3 rounded-[2rem] opacity-40 blur-2xl" aria-hidden style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))' }} />
          <div className="photo-frame"><img src={photo} alt={t('about.alt')} width="960" height="1200" loading="lazy" className="aspect-[4/5] w-full object-cover" /><span className="photo-scan" aria-hidden /><i aria-hidden /><i aria-hidden /><i aria-hidden /><i aria-hidden /></div>
        </motion.div>
        <div>
          <motion.h3 dir="auto" className="font-display text-3xl font-bold md:text-4xl" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6, delay: 0.15 }}>{t('about.who')}</motion.h3>
          <motion.p className="mt-5 max-w-2xl text-lg leading-9 text-muted md:text-xl md:leading-10" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6, delay: 0.3 }}>{t('about.text')}</motion.p>
        </div>
      </div>

      {/* at a glance: three short facts (numbers come from content/labs.js) + the picture, no card */}
      <div className="mt-16 grid items-center gap-8 md:mt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div>
          <h3 className="mb-5 font-mono text-xs tracking-[0.3em] text-primary rtl:font-display rtl:text-sm rtl:tracking-normal">{t('about.glanceTitle')}</h3>
          <dl className="glance">
            {rows.map(([k, v], i) => (
              <motion.div key={k} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: i * 0.1 }}>
                <dt>{t('about.' + k)}</dt>
                <dd>{v}</dd>
              </motion.div>
            ))}
          </dl>
        </div>
        <motion.div className="grid place-items-center" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7 }}>
          <img src={seesaw} alt="" aria-hidden loading="lazy" width="900" height="548" className="h-auto max-h-64 w-full max-w-md object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,.35)]" />
        </motion.div>
      </div>
    </Section>
  )
}
