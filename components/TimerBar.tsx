'use client'
import { motion } from 'framer-motion'

export function TimerBar({ duration = 30, color = 'var(--fib-teal)' }: { duration?: number; color?: string }) {
  return (
    <div className="w-full h-2 overflow-hidden" style={{ background: 'var(--fib-border)' }}>
      <motion.div
        className="h-full"
        style={{ background: color, originX: 0 }}
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration, ease: 'linear' }}
      />
    </div>
  )
}
