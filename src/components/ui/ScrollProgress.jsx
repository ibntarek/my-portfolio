import { motion, useScroll, useSpring } from 'motion/react'

// Thin accent line at the very top that fills as you scroll.
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return <motion.div aria-hidden data-menu-hide className="pointer-events-none fixed inset-x-0 top-0 z-[75] h-[3px] origin-left bg-accent rtl:origin-right" style={{ scaleX }} />
}
