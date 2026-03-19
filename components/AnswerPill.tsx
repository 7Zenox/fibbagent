'use client'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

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
      whileHover={!disabled ? { scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'relative w-full rounded-xl border-2 p-4 text-left transition-all',
        'text-white font-medium',
        selected && 'border-purple-400 bg-purple-900/60',
        !selected && !revealed && 'border-gray-600 bg-gray-800/60 hover:border-purple-500',
        revealed && isReal && 'border-yellow-400 bg-yellow-900/30',
        revealed && !isReal && 'border-gray-600 bg-gray-800/40',
        disabled && 'cursor-default',
      )}
    >
      <div className="flex items-start gap-3">
        <span className="shrink-0 w-7 h-7 rounded-full bg-purple-800 text-purple-200 text-sm font-bold flex items-center justify-center">
          {index + 1}
        </span>
        <span className="text-sm leading-snug">{text}</span>
      </div>
      {revealed && author && (
        <div className="mt-2 text-xs text-gray-400 pl-10">{isReal ? '✅ Real answer' : `🃏 Written by ${author}`}</div>
      )}
      {votes.length > 0 && (
        <div className="mt-1 pl-10 flex gap-1 flex-wrap">
          {votes.map((v) => (
            <span key={v} className="text-xs bg-gray-700 rounded px-1">{v}</span>
          ))}
        </div>
      )}
    </motion.button>
  )
}
