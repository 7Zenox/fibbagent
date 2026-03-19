'use client'
import { motion, AnimatePresence } from 'framer-motion'

interface ScorePopupProps {
  delta: number
  show: boolean
}

export function ScorePopup({ delta, show }: ScorePopupProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: -40 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className={`absolute font-bold text-lg pointer-events-none ${delta > 0 ? 'text-green-400' : 'text-red-400'}`}
        >
          {delta > 0 ? '+' : ''}{delta}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
