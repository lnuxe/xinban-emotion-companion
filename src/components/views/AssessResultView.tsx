import { motion } from 'motion/react'
import { AlertTriangle, MessageCircle, RotateCcw } from 'lucide-react'
import { scoreScale, type Scale } from '@/data/scales'
import { useApp } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Result = NonNullable<ReturnType<typeof scoreScale>>

const TONE: Record<string, { bar: string; text: string; bg: string }> = {
  ok: { bar: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-500/10' },
  watch: { bar: 'bg-amber-400', text: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-500/10' },
  warn: { bar: 'bg-orange-500', text: 'text-orange-700 dark:text-orange-300', bg: 'bg-orange-500/10' },
  alert: { bar: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300', bg: 'bg-rose-500/10' },
}

/**
 * 量表结果页。单独成文件：AssessView 已经超 250 行（AGENTS §4），
 * 结果页也是移动端最容易挤坏的一屏，独立出来更好改。
 */
export function AssessResultView({ scale, result, onRetake }: { scale: Scale; result: Result; onRetake: () => void }) {
  const send = useApp((s) => s.send)
  const setView = useApp((s) => s.setView)
  const band = result.band
  const tone = TONE[band.tone]
  const maxScore = scale.bands[scale.bands.length - 1].max

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pb-16 pt-5 break-words sm:px-6 sm:pt-6">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-[12px] text-ink-500 dark:text-ink-300">{scale.name} · 最近两周</p>
        {/* 数字与分级各自 nowrap，窄屏只整体换行，不从中间断字 */}
        <div className="mt-2 flex flex-wrap items-end gap-x-3 gap-y-1.5">
          <span className="text-[38px] font-semibold leading-none tabular-nums text-ink-900 sm:text-[40px] dark:text-white">
            {result.score}
          </span>
          <span className="whitespace-nowrap pb-1 text-[13px] text-ink-400">/ {maxScore}</span>
          <span
            className={cn(
              'mb-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-medium',
              tone.bg,
              tone.text,
            )}
          >
            {band.label}
          </span>
        </div>

        <div className="my-3 h-1.5 overflow-hidden rounded-full bg-ink-200/70 dark:bg-white/10">
          <div
            className={cn('h-full rounded-full transition-all', tone.bar)}
            style={{ width: Math.max(4, (result.score / maxScore) * 100) + '%' }}
          />
        </div>

        <p className="text-[13px] leading-relaxed text-ink-600 dark:text-ink-200">{band.read}</p>

        {result.criticalHits.length ? (
          <div className="mt-4 flex gap-2 rounded-2xl border border-rose-300/60 bg-rose-50 px-3.5 py-3 dark:border-rose-500/40 dark:bg-rose-950/40">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <p className="text-[12px] font-semibold text-rose-800 dark:text-rose-200">{scale.criticalNote}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <a
                  href="tel:12356"
                  className="inline-flex min-h-10 items-center rounded-lg bg-rose-600 px-3 text-[11.5px] font-semibold text-white"
                >
                  拨打 12356
                </a>
                <a
                  href="tel:120"
                  className="inline-flex min-h-10 items-center rounded-lg bg-rose-600/12 px-3 text-[11.5px] font-semibold text-rose-700 dark:text-rose-200"
                >
                  急救 120
                </a>
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-4 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 p-3.5">
          <p className="mb-1.5 text-[12px] font-semibold text-ink-700 dark:text-ink-100">接下来可以做的</p>
          <ul className="space-y-1.5">
            {band.advice.map((a) => (
              <li key={a} className="flex gap-2 text-[12px] leading-relaxed text-ink-600 dark:text-ink-300">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand-400" />
                {a}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="primary"
            className="gap-1.5"
            onClick={() => {
              setView('chat')
              void send(
                '我做了 ' + scale.name + '，得分 ' + result.score + '，结果是「' + band.label + '」。我想聊聊这个结果。',
              )
            }}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            和心伴聊聊这个结果
          </Button>
          <Button variant="outline" onClick={() => setView('help')}>
            去看校内求助路径
          </Button>
          <Button variant="ghost" className="gap-1.5" onClick={onRetake}>
            <RotateCcw className="h-3.5 w-3.5" />
            重测
          </Button>
        </div>

        <p className="mt-5 text-[10.5px] leading-relaxed text-ink-400">
          量表来源：{scale.source}。结果只保存在本机浏览器，不会上传。分数受最近状态影响很大，
          建议两周后复测看趋势，而不是盯住单次数字。
        </p>
      </motion.div>
    </div>
  )
}
