import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import BotIcon from '../components/ui/BotIcon'

export default function NotFound() {
  const { t } = useTranslation()
  // The host answers every unknown address with the app (200), so tell search engines this page must not be indexed.
  useEffect(() => {
    const m = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' })
    document.head.appendChild(m)
    const prev = document.title; document.title = '404 — ' + prev
    return () => { m.remove(); document.title = prev }
  }, [])
  return (
    <section className="grid min-h-[80vh] place-items-center px-4 pt-28 text-center">
      <div>
        <BotIcon label={t('contact.bot')} className="mx-auto mb-6" />
        <p className="font-heading gradient-text text-8xl leading-none md:text-9xl">404</p>
        <h1 className="mt-4 font-display text-2xl md:text-3xl">{t('notfound.title')}</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">{t('notfound.text')}</p>
        <Link to="/" className="btn btn-primary mt-8"><ArrowLeft className="btn-ico size-4 rtl:rotate-180" aria-hidden />{t('notfound.home')}</Link>
      </div>
    </section>
  )
}
