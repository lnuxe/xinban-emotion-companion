import { useMemo } from 'react'
import { motion } from 'motion/react'
import { Activity, Flame, Wind } from 'lucide-react'
import { useApp } from '@/lib/store'
import { Icon } from '@/components/ui/icon'
import { EMOTIONS, EMOTION_ORDER } from '@/data/emotions'
import { SELF_HELP } from '@/data/resources'
import { dayKey } from '@/lib/utils'

export function MoodRail() {
  const messages = useApp((s) => s.messages)
  const setUi = useApp((s) => s.setUi)

  const stats = useMemo(() => {
    const withEmotion = messages.filter((m) => m.role === 'user' && m.emotion)
    const today = withEmotion.filter((m) => dayKey(m.createdAt) === dayKey(Date.now()))
    const latest = withEmotion[withEmotion.length - 1]?.emotion ?? '平静'

    const days: { key: string; label: string; load: number; count: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = dayKey(d.getTime())
      const items = withEmotion.filter((m) => dayKey(m.createdAt) === key)
      const load = items.length
        ? Math.round(items.reduce((acc, m) => acc + (EMOTIONS[m.emotion!]?.load ?? 50), 0) / items.length)
        : 0
      days.push({ key, label: ['日', '一', '二', '三', '四', '五', '六'][d.getDay()], load, count: items.length })
    }

    const distribution = EMOTION_ORDER.map((k) => ({
      key: k,
      count: withEmotion.filter((m) => m.emotion === k).length,
    })).filter((x) => x.count > 0)

    return { latest, todayCount: today.length, days, distribution, total: withEmotion.length }
  }, [messages])

  const latestMeta = EMOTIONS[stats.latest]

  return (
    <aside className="flex h-full w-full flex-col gap-3 overflow-y-auto p-3">
      <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 p-3.5 backdrop-blur">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
          <Activity className="h-3 w-3" />
          此刻的情绪
        </div>
        <div className="mt-2.5 flex items-center gap-2.5">
          <Icon name={latestMeta.icon} className="h-6 w-6 text-ink-500 dark:text-ink-300" />
          <div>
            <p className="text-[16px] font-semibold leading-none text-ink-800 dark:text-white">{latestMeta.key}</p>
            <p className="mt-1 text-[11px] text-ink-400">今天已倾诉 {stats.todayCount} 次</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-brand-400 to-peach-400"
            initial={{ width: 0 }}
            animate={{ width: latestMeta.load + '%' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <p className="mt-1.5 text-[10.5px] text-ink-400">情绪负荷 {latestMeta.load}/100（越高越紧绷）</p>
      </div>

      <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 p-3.5 backdrop-blur">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
          <Flame className="h-3 w-3" />
          最近 7 天
        </div>
        <div className="mt-3 flex h-24 items-end justify-between gap-1.5">
          {stats.days.map((d) => (
            <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="relative flex h-full w-full items-end justify-center">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: d.count ? Math.max(12, d.load) + '%' : '4px' }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className={
                    'w-full max-w-[18px] rounded-md ' +
                    (d.count
                      ? d.load > 65
                        ? 'bg-gradient-to-t from-rose-400/80 to-rose-300'
                        : 'bg-gradient-to-t from-brand-500/80 to-brand-300'
                      : 'bg-ink-200 dark:bg-white/12')
                  }
                  title={d.count ? d.load + ' 负荷 · ' + d.count + ' 条' : '没有记录'}
                />
              </div>
              <span className="text-[10px] text-ink-400">{d.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-ink-400">柱高 = 当天对话的平均情绪负荷，仅存于本机。</p>
      </div>

      {stats.distribution.length ? (
        <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 p-3.5 backdrop-blur">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">这轮对话出现过</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {stats.distribution.map((d) => (
              <span
                key={d.key}
                className={'rounded-full px-2 py-0.5 text-[11px] font-medium ' + EMOTIONS[d.key].className}
              >
                <Icon name={EMOTIONS[d.key].icon} className="mr-0.5 inline h-3 w-3 align-[-2px]" />
                {d.key} ×{d.count}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 p-3.5 backdrop-blur">
        <div className="flex items-center justify-between">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">现在就做一件</p>
          <button
            onClick={() => setUi({ breathingOpen: true })}
            className="flex items-center gap-1 rounded-full bg-brand-500/10 px-2 py-0.5 text-[10.5px] font-semibold text-brand-600 hover:bg-brand-500/16 dark:text-brand-300"
          >
            <Wind className="h-3 w-3" />
            开始呼吸
          </button>
        </div>
        <ul className="mt-2 space-y-1.5">
          {SELF_HELP.slice(0, 3).map((s) => (
            <li key={s.title} className="rounded-xl bg-ink-100/60 px-2.5 py-2 dark:bg-white/5">
              <p className="text-[12px] font-semibold text-ink-700 dark:text-ink-100">{s.title}</p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-400">{s.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
