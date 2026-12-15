import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Compass, LifeBuoy, MessageCircle, ShieldQuestion } from 'lucide-react'
import { CATEGORIES, CONCERNS, type ConcernCategory } from '@/data/concerns'
import { useApp } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui/icon'

export function ConcernsView() {
  const [cat, setCat] = useState<ConcernCategory | '全部'>('全部')
  const [open, setOpen] = useState<string | null>(null)
  const send = useApp((s) => s.send)
  const setView = useApp((s) => s.setView)

  const list = useMemo(
    () => (cat === '全部' ? CONCERNS : CONCERNS.filter((c) => c.cat === cat)),
    [cat],
  )

  const talk = async (opener: string) => {
    setView('chat')
    await send(opener)
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-3 pb-16 pt-5 break-words sm:px-6 sm:pt-6">
      <header className="mb-5">
        <div className="flex items-center gap-2 text-[12px] font-medium text-brand-600 dark:text-brand-300">
          <Compass className="h-4 w-4" />
          大学生心理困境地图
        </div>
        <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-ink-900 sm:text-[26px] dark:text-white">
          你现在最贴近哪一种困境？
        </h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-ink-500 dark:text-ink-300">
          这些不是「病」，而是大学阶段很常见的发展性困境：几乎每个人都会在某一段时间里撞上其中一种。
          先对上号，再决定要不要聊、要不要找人帮忙。
        </p>
      </header>

      <div className="mb-5 flex flex-wrap gap-1.5">
        <CatChip active={cat === '全部'} onClick={() => setCat('全部')} label="全部" icon="sparkles" count={CONCERNS.length} />
        {CATEGORIES.map((c) => (
          <CatChip
            key={c.key}
            active={cat === c.key}
            onClick={() => setCat(c.key)}
            label={c.label}
            icon={c.icon}
            count={CONCERNS.filter((x) => x.cat === c.key).length}
          />
        ))}
      </div>

      <ul className="grid items-start gap-2.5 md:grid-cols-2">
        {list.map((c) => {
          const expanded = open === c.id
          return (
            <li
              key={c.id}
              className={cn(
                'overflow-hidden rounded-2xl border bg-[rgb(var(--surface))]/80 transition',
                expanded
                  ? 'border-brand-300/70 shadow-[0_16px_40px_-28px_rgba(109,91,208,0.6)]'
                  : 'border-[rgb(var(--border))] hover:border-brand-200/70',
              )}
            >
              <button
                onClick={() => setOpen(expanded ? null : c.id)}
                className="flex min-h-11 w-full items-start gap-2.5 px-3 py-3 text-left sm:px-3.5"
                aria-expanded={expanded}
              >
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-300">
                  <Icon name={c.icon} className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[13.5px] font-semibold text-ink-800 dark:text-ink-50">{c.title}</span>
                    <span className="rounded-full bg-ink-100 px-1.5 py-0.5 text-[9.5px] text-ink-500 dark:bg-white/8 dark:text-ink-300">
                      {c.cat}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[11.5px] leading-relaxed text-ink-500 dark:text-ink-300">
                    {c.oneLine}
                  </span>
                </span>
                <ChevronDown
                  className={cn('mt-1 h-3.5 w-3.5 shrink-0 text-ink-400 transition', expanded && 'rotate-180')}
                />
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
                      <Block title="常见的样子">
                        <ul className="space-y-1">
                          {c.signs.map((s) => (
                            <li key={s} className="flex gap-1.5 text-[11.5px] leading-relaxed text-ink-600 dark:text-ink-300">
                              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ink-300" />
                              {s}
                            </li>
                          ))}
                        </ul>
                      </Block>

                      <Block title="今天就能做的三件事" tone="brand">
                        <ol className="space-y-1">
                          {c.actions.map((a, i) => (
                            <li key={a} className="flex gap-2 text-[11.5px] leading-relaxed text-ink-700 dark:text-ink-200">
                              <span className="mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-500/12 text-[9.5px] font-bold text-brand-700 dark:text-brand-300">
                                {i + 1}
                              </span>
                              {a}
                            </li>
                          ))}
                        </ol>
                      </Block>

                      <div className="flex gap-2 rounded-xl bg-amber-500/8 px-2.5 py-2">
                        <ShieldQuestion className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                        <p className="text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-200/90">
                          <span className="font-semibold">什么时候该找专业帮助：</span>
                          {c.seek}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-0.5">
                        <Button
                          variant="primary"
                          className="min-h-10 flex-1 gap-1.5 sm:flex-none"
                          onClick={() => talk(c.opener)}
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          就这件事和心伴聊聊
                        </Button>
                        <Button variant="ghost" className="min-h-10 gap-1.5" onClick={() => setView('help')}>
                          <LifeBuoy className="h-3.5 w-3.5" />
                          去哪找帮助
                        </Button>
                        <Button
                          variant="ghost"
                          className="min-h-10"
                          onClick={() => {
                            navigator.clipboard?.writeText(c.actions.join('\n'))
                            useApp.getState().notify('三件事已复制到剪贴板')
                          }}
                        >
                          复制这三件事
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>

      <p className="mt-6 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-muted))]/50 px-3.5 py-3 text-[11px] leading-relaxed text-ink-500 dark:text-ink-300">
        这张地图是心理教育材料，不构成诊断。如果你在某一项上停留很久、已经影响吃饭睡觉上课，
        请到校心理咨询中心做一次正式评估——预约心理中心不等于「有病」，跟去校医院看感冒是一样的。
      </p>
    </div>
  )
}

function CatChip({
  active,
  onClick,
  label,
  icon,
  count,
}: {
  active: boolean
  onClick: () => void
  label: string
  icon: string
  count: number
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-[12px] transition',
        active
          ? 'border-brand-400/70 bg-brand-500/12 font-medium text-brand-800 dark:text-brand-200'
          : 'border-[rgb(var(--border))] text-ink-500 hover:border-brand-200 hover:text-ink-700 dark:text-ink-300',
      )}
    >
      <Icon name={icon} className="h-3.5 w-3.5" />
      {label}
      <span className="rounded-full bg-black/5 px-1 text-[9.5px] tabular-nums dark:bg-white/10">{count}</span>
    </button>
  )
}

function Block({
  title,
  tone = 'plain',
  children,
}: {
  title: string
  tone?: 'plain' | 'brand'
  children: React.ReactNode
}) {
  return (
    <div>
      <p
        className={cn(
          'mb-1 text-[10.5px] font-semibold uppercase tracking-[0.1em]',
          tone === 'brand' ? 'text-brand-600 dark:text-brand-300' : 'text-ink-400',
        )}
      >
        {title}
      </p>
      {children}
    </div>
  )
}
