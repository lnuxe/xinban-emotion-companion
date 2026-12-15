import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-[transform,background,color,box-shadow] duration-200 disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98] select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-[0_8px_24px_-10px_rgba(109,91,208,0.9)] hover:from-brand-400 hover:to-brand-500',
        secondary:
          'bg-ink-100 text-ink-700 hover:bg-ink-200 dark:bg-white/10 dark:text-ink-100 dark:hover:bg-white/15',
        outline:
          'border border-[rgb(var(--border))] bg-[rgb(var(--surface))] text-ink-700 hover:border-brand-300 hover:text-brand-700 dark:text-ink-100 dark:hover:border-brand-500/60 dark:hover:text-brand-200',
        ghost:
          'text-ink-500 hover:bg-ink-100 hover:text-ink-800 dark:text-ink-300 dark:hover:bg-white/8 dark:hover:text-white',
        soft: 'bg-brand-500/10 text-brand-700 hover:bg-brand-500/16 dark:text-brand-200',
        danger: 'bg-rose-500/12 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300',
      },
      size: {
        sm: 'h-8 px-3 text-[13px] rounded-lg',
        md: 'h-10 px-4',
        lg: 'h-12 px-6 text-[15px] rounded-2xl',
        icon: 'h-9 w-9 rounded-xl',
        'icon-sm': 'h-7 w-7 rounded-lg',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
  ),
)
Button.displayName = 'Button'

export { buttonVariants }
