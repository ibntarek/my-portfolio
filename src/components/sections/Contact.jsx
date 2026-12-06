import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Check, Copy, Mail as MailGlyph } from 'lucide-react'
import Section from '../ui/Section'
import BotIcon from '../ui/BotIcon'
import CvButton from '../ui/CvButton'
import { GitHubIcon, LinkedInIcon, MailIcon } from '../ui/icons'
import site from '../../content/site'
import { copyText, gmailCompose, mailtoLink } from '../../lib/contact'
import { firstTime } from '../../lib/firstView'

const bare = (u) => u.replace(/^https?:\/\/(www\.)?/, '')

export default function Contact() {
  const { t } = useTranslation()
  const l = site.links
  const [copied, setCopied] = useState(null)
  const [intro] = useState(() => firstTime('contact'))
  const timer = useRef(0)
  const copy = async (name, text) => {
    if (!(await copyText(text))) return
    setCopied(name); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(null), 1800)
  }
  const rows = [
    { name: 'GitHub', Icon: GitHubIcon, href: l.github, label: l.github && bare(l.github), copy: l.github },
    { name: 'LinkedIn', Icon: LinkedInIcon, href: l.linkedin, label: l.linkedin && bare(l.linkedin), copy: l.linkedin },
    // Mail: main click opens a Gmail message addressed to you; the small buttons open the visitor's mail app or copy the address
    { name: 'Mail', Icon: MailIcon, href: l.email && gmailCompose(l.email), label: l.email, copy: l.email, alt: l.email && { href: mailtoLink(l.email), label: t('contact.mailApp') } },
  ]
  return (
    <Section id="contact" title={t('contact.title')}>
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <motion.div {...(intro ? { initial: { opacity: 0, scale: 0.85, y: 40 }, whileInView: { opacity: 1, scale: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { type: 'spring', stiffness: 120, damping: 14, mass: 0.9 } } : {})}>
          <BotIcon label={t('contact.bot')} className="mb-6" />
          <p className="max-w-lg font-display text-2xl leading-snug md:text-3xl rtl:leading-relaxed">{t('contact.text')}</p>
          {l.cv && <CvButton href={l.cv} />}
        </motion.div>
        <ul className="grid gap-4">
          {rows.map(({ name, Icon, href, label, copy: value, alt }, idx) => {
            const Main = href ? 'a' : 'div'
            return (
              <motion.li key={name} initial={{ opacity: 0, y: 24, x: intro ? 40 : 0 }} whileInView={{ opacity: href ? 1 : 0.4, y: 0, x: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55, delay: (intro ? 0.25 : 0) + idx * 0.12 }} className={`contact-card glass flex items-center gap-2 rounded-2xl p-2 sm:gap-3 sm:p-3`}>
                <Main {...(href ? { href, target: '_blank', rel: 'noopener noreferrer', 'aria-label': name === 'Mail' ? t('contact.gmail') : name } : {})} className="contact-main flex min-w-0 flex-1 items-center gap-4 rounded-xl p-2 sm:gap-5">
                  <span className="contact-ico grid size-12 shrink-0 place-items-center rounded-xl border border-line sm:size-14"><Icon className="size-6 sm:size-7" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-lg">{name}</span>
                    <span dir="ltr" className="block break-all text-start font-mono text-xs text-muted sm:text-sm">{label}</span>
                  </span>
                  <ArrowUpRight className="contact-arrow hidden size-5 shrink-0 text-muted sm:block rtl:-scale-x-100" aria-hidden />
                </Main>
                {alt && <a href={alt.href} className="act" aria-label={alt.label} title={alt.label}><MailGlyph className="size-[18px]" aria-hidden /></a>}
                {value && (
                  <button type="button" onClick={() => copy(name, value)} data-ok={copied === name} className="act" aria-label={t('contact.copy', { name })} title={t('contact.copy', { name })}>
                    {copied === name ? <Check className="size-[18px]" aria-hidden /> : <Copy className="size-[18px]" aria-hidden />}
                  </button>
                )}
              </motion.li>
            )
          })}
        </ul>
      </div>
      <AnimatePresence>
        {copied && (
          <motion.p role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.25 }}
            className="glass fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 rounded-full px-5 py-3 text-sm shadow-lg">
            <Check className="size-4 text-accent" aria-hidden />{t('contact.copied')}
          </motion.p>
        )}
      </AnimatePresence>
    </Section>
  )
}
