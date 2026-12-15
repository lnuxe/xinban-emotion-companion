import { motion } from 'motion/react'
import { ArrowUpRight, Heart, Sparkles } from 'lucide-react'
import { findConcern } from '@/data/concerns'
import { SUGGESTED_REPLIES } from '@/lib/prompt'
import { useApp } from '@/lib/store'
import { isProxyEndpoint } from '@/lib/providers'
import { Icon } from '@/components/ui/icon'

/** 大学生最高频的六种困境，点一下就能开口 */
const QUICK = ['exam-anxiety', 'roommate', 'loneliness', 'insomnia', 'career', 'depression']
  .map((id) => findConcern(id))
  .filter((c): c is NonNullable<typeof c> => Boolean(c))

export function Welcome({ onPick }: { onPick: (text: string) => void }) {
  const settings = useApp((s) => s.settings)
  const setUi = useApp((s) => s.setUi)
  const configured = Boolean(settings.baseUrl) && (Boolean(settings.apiKey) || isProxyEndpoint(settings.baseUrl))

  return (
    <div className="mx-auto w-full max-w-2xl px-3 pb-6 pt-5 sm:px-4 sm:pt-10">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center"
      >
        <div className="relative mb-5 grid h-16 w-16 place-items-center">
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-brand-400/30" />
          <span className="absolute inset-2 rounded-full bg-brand-400/25 blur-md" />
          <span className="relative grid h-14 w-14 place-items-center rounded-[20px] bg-gradient-to-br from-brand-500 via-brand-600 to-peach-400 text-white shadow-xl shadow-brand-600/30">
            <Heart className="h-6 w-6" fill="currentColor" />
          </span>
        </div>
        <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-ink-800 sm:text-[30px] dark:text-white">
          嗨，我是<span className="text-gradient">心伴</span>。
        </h1>
        <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-500 dark:text-ink-300">
          这里没有评判，只有倾听。你可以从一件很小的事说起——今天最难熬的那半小时，或者只是“说不上来，但不太对”。
        </p>
        <div className="mt-3 flex min-h-10 flex-wrap items-center justify-center gap-x-1.5 rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/70 px-3 py-1 text-[11px] text-ink-500 backdrop-blur dark:text-ink-300">
          <Sparkles className="h-3 w-3 shrink-0 text-brand-500" />
          <span className="min-w-0 truncate">
            {configured ? '已接入 ' + settings.model : '本地演示模式 · 无需密钥也能体验'}
          </span>
          {!configured ? (
            <button
              onClick={() => setUi({ settingsOpen: true })}
              className="inline-flex h-10 items-center px-1 font-semibold text-brand-600 hover:underline dark:text-brand-300"
            >
              接入模型
            </button>
          ) : null}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8"
      >
        <p className="mb-2.5 px-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-400">
          此刻最贴近你的是
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {QUICK.map((c, i) => (
            <motion.button
              key={c.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + i * 0.04 }}
              onClick={() => onPick(c.opener)}
              className="group flex min-h-11 items-center gap-2 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 px-3 py-2.5 text-left text-[12.5px] font-medium text-ink-600 backdrop-blur transition hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700 hover:shadow-lg hover:shadow-brand-500/10 dark:text-ink-200 dark:hover:text-brand-200"
            >
              <Icon name={c.icon} className="h-4 w-4 shrink-0 text-brand-500" />
              <span className="truncate">{c.title}</span>
              <ArrowUpRight className="ml-auto h-3 w-3 shrink-0 opacity-0 transition group-hover:opacity-60" />
            </motion.button>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="mt-6 flex flex-wrap justify-center gap-1.5"
      >
        {SUGGESTED_REPLIES.map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className="inline-flex min-h-10 items-center rounded-full border border-dashed border-[rgb(var(--border))] px-3 text-[11.5px] text-ink-500 transition hover:border-brand-300 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300"
          >
            {s}
          </button>
        ))}
      </motion.div>
    </div>
  )
}
