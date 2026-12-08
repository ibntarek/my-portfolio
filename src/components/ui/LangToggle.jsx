import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { Languages } from 'lucide-react'
import { veil } from '../../lib/veil'

export default function LangToggle() {
  const { i18n } = useTranslation()
  const ar = i18n.language === 'ar'
  return (
    <button onClick={() => veil({
      color: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#02070A',
      apply: () => i18n.changeLanguage(ar ? 'en' : 'ar'),
      ready: () => Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 450))]),   // wait (briefly) for the fonts, so the text never flashes in a fallback font
    })} aria-label={ar ? 'Switch to English' : 'التبديل إلى العربية'}
      className="ctl group h-10 gap-2 rounded-full px-3 text-sm sm:h-11 sm:px-4 font-semibold">
      <Languages className="hidden size-[18px] sm:block text-primary transition-transform duration-300 group-hover:rotate-12 group-active:scale-90" aria-hidden />
      <motion.span key={ar ? 'en' : 'ar'} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.25 }} className="inline-block min-w-[2ch] text-center">
        {ar ? 'EN' : 'عربي'}
      </motion.span>
    </button>
  )
}
