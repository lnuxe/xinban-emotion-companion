import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, TriangleAlert, XCircle } from 'lucide-react'
import { useApp } from '@/lib/store'

const ICONS = {
  ok: CheckCircle2,
  warn: TriangleAlert,
  error: XCircle,
}

export function Toaster() {
  const toast = useApp((s) => s.toast)
  const Icon = toast ? ICONS[toast.tone] : CheckCircle2
  return (
    // 小屏抬高：输入框 + 免责声明占住底部约 6.5rem，toast 压在它们上面就不遮字
    <div className="pointer-events-none fixed bottom-[max(6.5rem,calc(env(safe-area-inset-bottom)+6.5rem))] left-1/2 z-[80] -translate-x-1/2 sm:bottom-6">
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-4 py-2 text-[12.5px] font-medium text-ink-700 shadow-xl dark:text-ink-100"
          >
            <Icon
              className={
                'h-4 w-4 ' +
                (toast.tone === 'ok' ? 'text-emerald-500' : toast.tone === 'warn' ? 'text-amber-500' : 'text-rose-500')
              }
            />
            {toast.text}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
