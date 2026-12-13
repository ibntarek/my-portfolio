import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { scrollToY } from '../../lib/scrollLock'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp } from 'lucide-react'

export default function BackToTop() {
  const { t } = useTranslation()
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(scrollY > innerHeight * 1.2)
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.button type="button" aria-label={t('ui.top')} title={t('ui.top')} onClick={() => scrollToY(0, { smooth: true })}
          initial={{ opacity: 0, y: 16, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.8 }} transition={{ duration: 0.25 }}
          data-menu-hide className="ctl fixed bottom-5 end-4 z-[70] size-12 rounded-full sm:end-6">
          <ArrowUp className="size-5" aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
