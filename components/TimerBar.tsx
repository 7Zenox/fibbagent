'use client'
import { motion } from 'framer-motion'

export function TimerBar({ duration = 30 }: { duration?: number }) {
  return (
    <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
        initial={{ scaleX: 1, originX: 0 }}
        animate={{ scaleX: 0 }}
        transition={{ duration, ease: 'linear' }}
      />
    </div>
  )
}
