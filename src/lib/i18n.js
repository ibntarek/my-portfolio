import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '../locales/en.json'
import ar from '../locales/ar.json'
import site from '../content/site'
let saved = 'en'
try { saved = localStorage.getItem('lang') || 'en' } catch {}
i18n.use(initReactI18next).init({ resources: { en: { translation: en }, ar: { translation: ar } }, lng: saved, fallbackLng: 'en', interpolation: { escapeValue: false } })
const apply = (l) => { if (location.pathname === '/') document.title = site.title[l]; document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; try { localStorage.setItem('lang', l) } catch {} }
apply(saved)
i18n.on('languageChanged', apply)
export default i18n
