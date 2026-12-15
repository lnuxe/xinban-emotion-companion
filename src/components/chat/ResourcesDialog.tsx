import { useState } from 'react'
import { Phone, LifeBuoy, Sparkles, Globe2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useApp } from '@/lib/store'
import { EMERGENCY_NOTE, HOTLINES } from '@/data/hotlines'
import { GROUNDING_54321, SELF_HELP } from '@/data/resources'
import { cn } from '@/lib/utils'

const TABS = [
  { id: 'hotline', label: '热线', icon: Phone },
  { id: 'grounding', label: '着陆', icon: Globe2 },
  { id: 'self', label: '自助', icon: Sparkles },
] as const

export function ResourcesDialog() {
  const open = useApp((s) => s.resourcesOpen)
  const setUi = useApp((s) => s.setUi)
  const [tab, setTab] = useState<'hotline' | 'grounding' | 'self'>('hotline')

  return (
    <Dialog open={open} onOpenChange={(v) => setUi({ resourcesOpen: v })}>
      <DialogContent className="max-w-lg">
        <div className="mb-4 flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-300">
            <LifeBuoy className="h-4 w-4" />
          </span>
          <div>
            <DialogTitle>现在就能用的帮助</DialogTitle>
            <DialogDescription>如果此刻很危险，请优先打电话，而不是继续聊天。</DialogDescription>
          </div>
        </div>

        <div className="mb-4 flex gap-1 rounded-xl bg-ink-100/70 p-1 dark:bg-white/6">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-[12px] font-medium transition',
                tab === t.id
                  ? 'bg-[rgb(var(--surface))] text-ink-800 shadow-sm dark:text-white'
                  : 'text-ink-500 hover:text-ink-700 dark:text-ink-400',
              )}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'hotline' ? (
          <div className="space-y-2">
            <div className="rounded-xl border border-rose-300/60 bg-rose-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200">
              {EMERGENCY_NOTE}
            </div>
            <ul className="max-h-[46vh] space-y-1.5 overflow-y-auto overscroll-contain pr-1">
              {HOTLINES.map((h) => (
                <li
                  key={h.name}
                  className="flex items-center gap-2 rounded-xl border border-[rgb(var(--border))] px-3 py-2 transition hover:border-brand-300"
                >
                  <span className="w-16 shrink-0 text-[10.5px] font-semibold text-ink-400">{h.region}</span>
                  <span className="min-w-0 flex-1 truncate text-[12px] text-ink-700 dark:text-ink-200">{h.name}</span>
                  <a
                    href={'tel:' + (h.tel ?? h.number)}
                    className="inline-flex min-h-10 shrink-0 items-center rounded-lg bg-brand-500/10 px-2.5 text-[12px] font-semibold tabular-nums text-brand-700 hover:bg-brand-500/18 dark:text-brand-300"
                  >
                    {h.number}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-[10.5px] leading-relaxed text-ink-400">
              热线号码会随政策更新，境外请以当地卫生部门公布为准。中国大陆可先拨 12356（2025 年起全国统一心理援助热线）。
            </p>
          </div>
        ) : null}

        {tab === 'grounding' ? (
          <ol className="space-y-2">
            {GROUNDING_54321.map((s, i) => (
              <li key={s.title} className="flex gap-2.5 rounded-xl border border-[rgb(var(--border))] px-3 py-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-500/12 text-[10.5px] font-bold text-brand-700 dark:text-brand-300">
                  {i + 1}
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold text-ink-700 dark:text-ink-100">{s.title}</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500 dark:text-ink-300">{s.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : null}

        {tab === 'self' ? (
          <ul className="space-y-2">
            {SELF_HELP.map((s) => (
              <li key={s.title} className="rounded-xl border border-[rgb(var(--border))] px-3 py-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[12.5px] font-semibold text-ink-700 dark:text-ink-100">{s.title}</p>
                  <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] text-ink-500 dark:bg-white/8 dark:text-ink-300">
                    {s.tag}
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-500 dark:text-ink-300">{s.desc}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
