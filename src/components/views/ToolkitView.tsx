import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, ClipboardList, LifeBuoy, Lightbulb, MessageCircle, Wrench } from 'lucide-react'
import { TOOLS } from '@/data/toolkit'
import { useApp } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui/icon'

export function ToolkitView() {
  const [open, setOpen] = useState<string | null>(TOOLS[0].id)
  const send = useApp((s) => s.send)
  const setView = useApp((s) => s.setView)

  return (
    <div className="mx-auto w-full max-w-4xl px-3 pb-16 pt-5 break-words sm:px-6 sm:pt-6">
      <header className="mb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-brand-600 dark:text-brand-300">
          <Wrench className="h-4 w-4" />
          自助练习工具包
        </div>
        <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-ink-900 sm:text-[26px] dark:text-white">
          八个有证据的练习，今天就能开始
        </h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-ink-500 dark:text-ink-300">
          来自认知行为治疗（CBT）、失眠认知行为治疗（CBT-I）、动机式访谈与安全计划。
          每个工具都可以单独用，也可以点「和心伴练一遍」，让对话陪你走完。
        </p>
      </header>

      <div className="space-y-2.5">
        {TOOLS.map((t) => {
          const expanded = open === t.id
          return (
            <section
              key={t.id}
              className={cn(
                'overflow-hidden rounded-2xl border bg-[rgb(var(--surface))]/80 transition',
                expanded ? 'border-brand-300/70' : 'border-[rgb(var(--border))] hover:border-brand-200/70',
              )}
            >
              <button
                onClick={() => setOpen(expanded ? null : t.id)}
                className="flex min-h-11 w-full items-center gap-3 px-3 py-3 text-left sm:px-3.5"
                aria-expanded={expanded}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300">
                  <Icon name={t.icon} className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[13.5px] font-semibold text-ink-800 dark:text-ink-50">{t.title}</span>
                    <span className="rounded-full bg-ink-100 px-1.5 py-0.5 text-[9.5px] text-ink-500 dark:bg-white/8 dark:text-ink-300">
                      {t.minutes}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[11.5px] text-ink-500 dark:text-ink-300">{t.subtitle}</span>
                </span>
                <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 text-ink-400 transition', expanded && 'rotate-180')} />
              </button>

              <AnimatePresence initial={false}>
                {expanded ? (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                  >
                    <div className="space-y-3 border-t border-[rgb(var(--border))]/70 px-3.5 py-3">
                      <p className="rounded-xl bg-ink-100/60 px-2.5 py-2 text-[11.5px] leading-relaxed text-ink-600 dark:bg-white/5 dark:text-ink-300">
                        <span className="font-semibold text-ink-700 dark:text-ink-100">为什么有效：</span>
                        {t.why}
                      </p>

                      <ol className="space-y-2">
                        {t.steps.map((s, i) => (
                          <li key={s.title} className="flex gap-2.5">
                            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-500/12 text-[10px] font-bold text-brand-700 dark:text-brand-300">
                              {i + 1}
                            </span>
                            <div>
                              <p className="text-[12px] font-semibold text-ink-700 dark:text-ink-100">{s.title}</p>
                              <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500 dark:text-ink-300">
                                {s.detail}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ol>

                      <p className="flex gap-1.5 rounded-xl bg-emerald-500/8 px-2.5 py-2 text-[11px] leading-relaxed text-emerald-800/90 dark:text-emerald-200/90">
                        <Lightbulb className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden />
                        {t.tip}
                      </p>

                      <Button
                        variant="primary"
                        className="min-h-10 w-full gap-1.5 sm:w-auto"
                        onClick={() => {
                          setView('chat')
                          void send(t.prompt)
                        }}
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        和心伴练一遍
                      </Button>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </section>
          )
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-muted))]/50 px-3.5 py-3">
        <p className="text-[11px] leading-relaxed text-ink-500 dark:text-ink-300">
          这些练习对轻中度困扰有帮助，但不能替代治疗。如果练习时情绪明显变差、或者出现自伤念头，请停下来，
          联系校心理中心或拨打 12356。
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button variant="ghost" className="min-h-10 gap-1.5" onClick={() => setView('help')}>
            <LifeBuoy className="h-3.5 w-3.5" />
            求助路径与热线
          </Button>
          <Button variant="ghost" className="min-h-10 gap-1.5" onClick={() => setView('assess')}>
            <ClipboardList className="h-3.5 w-3.5" />
            先量一量
          </Button>
        </div>
      </div>
    </div>
  )
}
