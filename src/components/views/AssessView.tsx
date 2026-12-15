import { useMemo, useState } from 'react'
import { ArrowLeft, ClipboardList, RotateCcw, ShieldAlert } from 'lucide-react'
import { SCALES, scoreScale, type Scale, type ScaleId } from '@/data/scales'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { AssessResultView } from './AssessResultView'

type Phase = 'pick' | 'quiz' | 'result'

const STORE_KEY = 'xinban.assess.v1'

interface Saved {
  score: number
  at: number
  label: string
}

function loadSaved(): Partial<Record<ScaleId, Saved>> {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') as Partial<Record<ScaleId, Saved>>
  } catch {
    return {}
  }
}

export function AssessView() {
  const [phase, setPhase] = useState<Phase>('pick')
  const [scale, setScale] = useState<Scale | null>(null)
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const [saved, setSaved] = useState(loadSaved)

  const start = (s: Scale) => {
    setScale(s)
    setAnswers(Array(s.items.length).fill(null))
    setPhase('quiz')
  }

  const result = useMemo(() => (scale ? scoreScale(scale, answers) : null), [scale, answers])

  const answered = answers.filter((v) => v !== null).length
  const complete = scale ? answered === scale.items.length : false

  const finish = () => {
    if (!scale || !result) return
    const next = { ...saved, [scale.id]: { score: result.score, at: Date.now(), label: result.band.label } }
    localStorage.setItem(STORE_KEY, JSON.stringify(next))
    setSaved(next)
    setPhase('result')
  }

  if (phase === 'pick' || !scale) {
    return (
      <div className="mx-auto w-full max-w-3xl px-3 pb-16 pt-5 break-words sm:px-6 sm:pt-6">
        <header className="mb-5">
          <div className="flex items-center gap-2 text-[12px] font-medium text-brand-600 dark:text-brand-300">
            <ClipboardList className="h-4 w-4" />
            自评量表
          </div>
          <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-ink-900 sm:text-[26px] dark:text-white">
            先量一量，再决定怎么做
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-ink-500 dark:text-ink-300">
            三个国际通用的筛查量表，两分钟能填完。它们的用途是帮你判断「要不要找人聊」，
            <strong className="font-semibold text-ink-700 dark:text-ink-100">不是诊断</strong>——
            诊断只能由精神科医生做出。
          </p>
        </header>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {SCALES.map((s) => {
            const last = saved[s.id]
            return (
              <button
                key={s.id}
                onClick={() => start(s)}
                className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 p-3.5 text-left transition hover:border-brand-300 hover:shadow-[0_16px_36px_-30px_rgba(109,91,208,0.8)]"
              >
                <p className="text-[13.5px] font-semibold text-ink-800 dark:text-ink-50">{s.name}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-500 dark:text-ink-300">{s.intro}</p>
                <p className="mt-2 text-[10.5px] text-ink-400">
                  {s.items.length} 题 · 约 2 分钟
                  {last ? '' : ' · 未测'}
                </p>
                {last ? (
                  <p className="mt-1 text-[10.5px] text-brand-600 dark:text-brand-300">
                    上次：{last.score} 分（{last.label}）
                  </p>
                ) : null}
              </button>
            )
          })}
        </div>

        <div className="mt-5 flex gap-2 rounded-2xl bg-amber-500/8 px-3.5 py-3">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="text-[11.5px] leading-relaxed text-amber-900/90 dark:text-amber-200/90">
            量表不是考试，没有「分数低才好」。如实填，才有用。如果你此刻有伤害自己的念头，
            先不要做题，直接拨打{' '}
            <a className="inline-flex min-h-10 items-center font-semibold underline" href="tel:12356">
              12356
            </a>
            或
            <a className="inline-flex min-h-10 items-center font-semibold underline" href="tel:120">
              120
            </a>
            。
          </p>
        </div>
      </div>
    )
  }

  if (phase === 'quiz') {
    return (
      <div className="mx-auto w-full max-w-3xl px-3 pb-16 pt-5 break-words sm:px-6 sm:pt-6">
        <button
          onClick={() => setPhase('pick')}
          className="mb-2 inline-flex min-h-10 items-center gap-1 text-[12px] text-ink-500 hover:text-ink-800 dark:text-ink-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          换一个量表
        </button>

        <h1 className="text-[20px] font-semibold tracking-tight text-ink-900 dark:text-white">{scale.name}</h1>
        <p className="mt-1 text-[12px] text-ink-500 dark:text-ink-300">{scale.window}</p>

        <div className="my-4 h-1 overflow-hidden rounded-full bg-ink-200/70 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-peach-400 transition-all"
            style={{ width: (answered / scale.items.length) * 100 + '%' }}
          />
        </div>

        <ol className="space-y-2">
          {scale.items.map((item, i) => (
            <li key={item} className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 p-3">
              <p className="flex gap-2 text-[12.5px] leading-relaxed text-ink-700 dark:text-ink-100">
                <span className="shrink-0 tabular-nums text-ink-400">{i + 1}.</span>
                {item}
              </p>
              {/* 窄屏两列：选项按钮高度 ≥ 44，避免一行四个挤成小字 */}
              <div className="mt-2 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
                {scale.options.map((o) => {
                  const active = answers[i] === o.value
                  return (
                    <button
                      key={o.value}
                      onClick={() => setAnswers((prev) => prev.map((v, idx) => (idx === i ? o.value : v)))}
                      className={cn(
                        'min-h-11 rounded-lg border px-2.5 py-2 text-[11.5px] leading-tight transition',
                        active
                          ? 'border-brand-400 bg-brand-500/14 font-medium text-brand-800 dark:text-brand-200'
                          : 'border-[rgb(var(--border))] text-ink-500 hover:border-brand-200 hover:text-ink-700 dark:text-ink-300',
                      )}
                    >
                      {o.label}
                    </button>
                  )
                })}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="primary" disabled={!complete} onClick={finish}>
            看结果（{answered}/{scale.items.length}）
          </Button>
          <Button variant="ghost" className="gap-1.5" onClick={() => setAnswers(Array(scale.items.length).fill(null))}>
            <RotateCcw className="h-3.5 w-3.5" />
            重填
          </Button>
        </div>
      </div>
    )
  }

  return <AssessResultView scale={scale} result={result!} onRetake={() => start(scale)} />
}

