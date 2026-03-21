'use client'
import { motion } from 'framer-motion'

interface AnswerPillProps {
  index: number
  text: string
  selected?: boolean
  disabled?: boolean
  onClick?: () => void
  votes?: string[]
  revealed?: boolean
  isReal?: boolean
  author?: string
}

const LABELS = 'ABCDEFGHIJ'.split('')

export function AnswerPill({
  index,
  text,
  selected,
  disabled,
  onClick,
  votes = [],
  revealed,
  isReal,
  author,
}: AnswerPillProps) {
  return (
    <motion.button
      whileHover={!disabled ? { x: 4 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      onClick={onClick}
      disabled={disabled}
      className="relative w-full flex items-start gap-4 px-5 py-4 text-left transition-all"
      style={{
        background: isReal && revealed ? 'var(--fib-teal)' : selected ? '#2a2a2a' : 'var(--fib-card)',
        border: `2px solid ${selected ? 'var(--fib-yellow)' : revealed && isReal ? 'var(--fib-teal)' : 'var(--fib-border)'}`,
        color: isReal && revealed ? '#111' : '#fff',
        cursor: disabled ? 'default' : 'pointer',
      }}
    >
      <span
        className="shrink-0 w-8 h-8 flex items-center justify-center text-sm font-black"
        style={{
          background: isReal && revealed ? '#111' : selected ? 'var(--fib-yellow)' : 'var(--fib-border)',
          color: isReal && revealed ? 'var(--fib-teal)' : selected ? '#111' : '#fff',
        }}
      >
        {LABELS[index]}
      </span>
      <div className="flex-1">
        <span className="text-sm font-medium leading-snug">{text}</span>
        {revealed && author && (
          <div className="mt-1 text-xs font-black uppercase tracking-widest" style={{ opacity: 0.7 }}>
            {isReal ? '✓ Real answer' : `Written by ${author}`}
          </div>
        )}
        {votes.length > 0 && (
          <div className="mt-1 flex gap-1 flex-wrap">
            {votes.map((v) => (
              <span
                key={v}
                className="text-xs font-bold px-1"
                style={{ background: 'var(--fib-border)', color: 'var(--fib-muted)' }}
              >
                {v}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.button>
  )
}
