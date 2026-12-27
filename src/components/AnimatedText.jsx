import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { cn } from '../lib/format.js'

/**
 * Teks angka/IP yang beranimasi halus saat nilainya berubah:
 * angka lama naik dan memudar, angka baru masuk dari bawah.
 * Bila pengguna memilih reduced motion, transisi diganti fade singkat.
 */
export default function AnimatedText({ text, className }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <span
      className={cn(
        'inline-flex overflow-hidden py-[0.08em] my-[-0.08em] align-bottom',
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          className="inline-block whitespace-nowrap"
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { y: '0.72em', opacity: 0, filter: 'blur(3px)' }
          }
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : { y: '-0.72em', opacity: 0, filter: 'blur(3px)' }
          }
          transition={{ duration: shouldReduceMotion ? 0.12 : 0.26, ease: [0.22, 1, 0.36, 1] }}
          style={{ willChange: 'transform, opacity, filter' }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
