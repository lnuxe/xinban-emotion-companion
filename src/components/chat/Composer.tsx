import { useEffect, useRef, useState } from 'react'
import { ArrowUp, LifeBuoy, Square, Wind } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

export function Composer({ onSend }: { onSend: (text: string) => void }) {
  const [value, setValue] = useState('')
  const ref = useRef<HTMLTextAreaElement>(null)
  const streaming = useApp((s) => s.streaming)
  const stop = useApp((s) => s.stop)
  const setUi = useApp((s) => s.setUi)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  }, [value])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'TEXTAREA' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault()
        ref.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const submit = () => {
    const text = value.trim()
    if (!text || streaming) return
    setValue('')
    onSend(text)
  }

  return (
    <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pb-[max(10px,env(safe-area-inset-bottom))] sm:px-4">
      <div
        className={cn(
          'rounded-[22px] border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/92 p-2 shadow-[0_18px_50px_-24px_rgba(76,60,150,0.45)] backdrop-blur transition focus-within:border-brand-400/80 focus-within:shadow-[0_20px_60px_-26px_rgba(109,91,208,0.6)]',
        )}
      >
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              submit()
            }
          }}
          rows={1}
          placeholder="把想说的写在这里…"
          aria-label="消息输入框"
          className="max-h-[min(10rem,32dvh)] w-full resize-none bg-transparent px-2.5 py-2 text-[13.5px] leading-relaxed text-ink-800 outline-none placeholder:text-ink-400 dark:text-ink-100 sm:text-[14px]"
        />
        <div className="flex items-center gap-1 px-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className="h-10 w-10 shrink-0"
                onClick={() => setUi({ breathingOpen: true })}
                aria-label="呼吸练习"
              >
                <Wind className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>呼吸练习</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className="h-10 w-10 shrink-0"
                onClick={() => setUi({ resourcesOpen: true })}
                aria-label="危机资源"
              >
                <LifeBuoy className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>危机资源与热线</TooltipContent>
          </Tooltip>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="mr-0.5 hidden text-[10.5px] tabular-nums text-ink-400 sm:block">
              {value.length ? value.length + ' 字' : 'Shift + Enter 换行'}
            </span>
            {streaming ? (
              <Button variant="secondary" onClick={stop} className="h-11 gap-1.5 rounded-xl px-4">
                <Square className="h-3 w-3" fill="currentColor" />
                停止
              </Button>
            ) : (
              /* 发送键 ≥ 44×44：小屏拇指命中率 */
              <Button
                variant="primary"
                onClick={submit}
                disabled={!value.trim()}
                aria-label="发送"
                className="h-11 w-11 rounded-xl"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
      <p className="mt-1.5 text-center text-[10.5px] leading-snug text-ink-400">
        心伴不是专业心理咨询或医疗诊断。若你处于紧急危险中，请立即拨打 <span className="font-semibold text-ink-500">110 / 120</span> 或心理援助热线{' '}
        <span className="font-semibold text-ink-500">12356</span>。
      </p>
    </div>
  )
}
