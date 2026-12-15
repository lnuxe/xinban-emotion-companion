import * as React from 'react'
import { cn } from '@/lib/utils'

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn('block text-[12px] font-semibold tracking-wide text-ink-600 dark:text-ink-200', className)}
      {...props}
    />
  )
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-10 w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-3 text-[13px] text-ink-800 outline-none transition placeholder:text-ink-400 hover:border-brand-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/12 dark:text-white dark:placeholder:text-ink-500',
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = 'Input'

export function FieldRow({
  label,
  hint,
  children,
  className,
}: {
  label: string
  hint?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label>{label}</Label>
      {children}
      {hint ? <p className="text-[11px] leading-relaxed text-ink-400 dark:text-ink-400">{hint}</p> : null}
    </div>
  )
}
