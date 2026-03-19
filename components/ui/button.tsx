import * as React from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed',
          variant === 'default' && 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/40',
          variant === 'outline' && 'border-2 border-purple-500 text-purple-300 hover:bg-purple-900/40',
          variant === 'ghost' && 'text-purple-300 hover:bg-purple-900/40',
          size === 'sm' && 'px-3 py-1.5 text-sm',
          size === 'md' && 'px-5 py-2.5 text-base',
          size === 'lg' && 'px-8 py-4 text-xl',
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'
