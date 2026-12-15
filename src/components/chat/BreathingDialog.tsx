import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Pause, Play, RotateCcw, Wind } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useApp } from '@/lib/store'

const PHASES = [
  { label: '吸气', seconds: 4, scale: 1, color: 'from-brand-400 to-brand-600' },
  { label: '屏息', seconds: 7, scale: 1, color: 'from-brand-500 to-brand-700' },
  { label: '呼气', seconds: 8, scale: 0.62, color: 'from-peach-300 to-peach-500' },
] as const

export function BreathingDialog() {
  const open = useApp((s) => s.breathingOpen)
  const setUi = useApp((s) => s.setUi)
  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState(0)
  const [left, setLeft] = useState<number>(PHASES[0].seconds)
  const [rounds, setRounds] = useState(0)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    if (!open) {
      setRunning(false)
      setPhase(0)
      setLeft(PHASES[0].seconds)
      setRounds(0)
    }
  }, [open])

  useEffect(() => {
    if (!running) return
    timer.current = window.setInterval(() => {
      setLeft((prev) => {
        if (prev > 1) return prev - 1
        const next = (phase + 1) % PHASES.length
        setPhase(next)
        if (next === 0) setRounds((r) => r + 1)
        return PHASES[next].seconds
      })
    }, 1000)
    return () => {
      if (timer.current) window.clearInterval(timer.current)
    }
  }, [running, phase])

  if (!open) return null
  const current = PHASES[phase]

  return (
    <div className="fixed inset-0 z-[75] grid place-items-center bg-ink-950/55 p-4 backdrop-blur-sm" onClick={() => setUi({ breathingOpen: false })}>
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] p-6 text-center shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-400">
          <Wind className="h-3.5 w-3.5" />
          4-7-8 呼吸
        </div>

        <div className="relative mx-auto my-2 grid h-56 w-56 place-items-center">
          <motion.div
            className={'absolute h-44 w-44 rounded-full bg-gradient-to-br ' + current.color + ' opacity-90 blur-[2px]'}
            animate={{ scale: running ? current.scale : 0.7 }}
            transition={{ duration: running ? current.seconds : 0.6, ease: current.label === '屏息' ? 'linear' : 'easeInOut' }}
          />
          <div className="absolute h-44 w-44 rounded-full border border-white/40" />
          <div className="relative z-10 text-white">
            <p className="text-[19px] font-semibold tracking-wide drop-shadow">{current.label}</p>
            <p className="mt-0.5 text-[34px] font-light leading-none tabular-nums drop-shadow">{left}</p>
          </div>
        </div>

        <p className="text-[12.5px] leading-relaxed text-ink-500 dark:text-ink-300">
          已完整呼吸 <span className="font-semibold text-ink-700 dark:text-white">{rounds}</span> 轮。做 4 轮就能让心率慢下来一点。
        </p>

        <div className="mt-5 flex justify-center gap-2">
          <Button variant={running ? 'secondary' : 'primary'} onClick={() => setRunning((r) => !r)} className="gap-1.5 px-5">
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? '暂停' : '开始'}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setRunning(false)
              setPhase(0)
              setLeft(PHASES[0].seconds)
              setRounds(0)
            }}
            className="gap-1.5"
          >
            <RotateCcw className="h-4 w-4" />
            重来
          </Button>
        </div>
        <button
          onClick={() => setUi({ breathingOpen: false })}
          className="mt-3 text-[11.5px] text-ink-400 underline-offset-2 hover:underline"
        >
          先不做了
        </button>
      </motion.div>
    </div>
  )
}
