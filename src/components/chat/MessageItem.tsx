import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { motion } from 'motion/react'
import { AlertTriangle, Check, Copy, Heart, RefreshCw, ShieldAlert } from 'lucide-react'
import type { ChatMessage } from '@/lib/types'
import { EMOTIONS } from '@/data/emotions'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn, copyText } from '@/lib/utils'
import { useApp } from '@/lib/store'
import { Icon } from '@/components/ui/icon'

export function MessageItem({ message, isLast }: { message: ChatMessage; isLast: boolean }) {
  const [copied, setCopied] = useState(false)
  const regenerate = useApp((s) => s.regenerate)
  const streaming = useApp((s) => s.streaming)
  const isUser = message.role === 'user'
  const emotion = message.emotion ? EMOTIONS[message.emotion] : null
  const isCrisis = message.mode === 'crisis'

  const copy = async () => {
    const ok = await copyText(message.content)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className={cn('group flex w-full gap-2.5 sm:gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {!isUser ? (
        <div
          className={cn(
            'mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white shadow-sm',
            isCrisis
              ? 'bg-gradient-to-br from-rose-500 to-orange-500 shadow-rose-500/30'
              : 'bg-gradient-to-br from-brand-500 to-peach-400 shadow-brand-500/25',
          )}
        >
          {isCrisis ? <ShieldAlert className="h-4 w-4" /> : <Heart className="h-3.5 w-3.5" fill="currentColor" />}
        </div>
      ) : null}

      <div className={cn('flex min-w-0 flex-col gap-1.5', isUser ? 'items-end' : 'items-start', 'max-w-[88%] sm:max-w-[78%]')}>
        <div
          className={cn(
            'w-fit max-w-full rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-[1.75] shadow-sm sm:text-[14px]',
            isUser
              ? 'rounded-br-md bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-brand-600/20'
              : 'rounded-bl-md border border-[rgb(var(--border))] bg-[rgb(var(--surface))] text-ink-800 dark:text-ink-100',
            isCrisis &&
              'border-rose-300/70 bg-rose-50 text-rose-900 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-100',
            message.error && !isCrisis && 'border-amber-300/60 bg-amber-50/80 dark:bg-amber-950/30',
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : message.content ? (
            <div className="md-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
              {streaming && isLast ? (
                <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-current align-middle opacity-70" />
              ) : null}
            </div>
          ) : (
            <TypingDots />
          )}
          {message.aborted ? (
            <p className="mt-1.5 text-[11px] text-ink-400">已停止生成</p>
          ) : null}
        </div>

        <div className={cn('flex flex-wrap items-center gap-1.5 px-0.5', isUser && 'justify-end')}>
          {emotion ? (
            <Badge className={emotion.className}>
              <Icon name={emotion.icon} className="h-3 w-3" />
              {emotion.key}
            </Badge>
          ) : null}
          {message.mode === 'demo' ? (
            <Badge className="bg-amber-500/12 text-amber-700 dark:text-amber-300">本地演示</Badge>
          ) : null}
          {message.mode === 'crisis' ? (
            <Badge className="bg-rose-500/12 font-semibold text-rose-700 dark:text-rose-300">安全分支</Badge>
          ) : null}
          {message.source ? (
            <Badge className="bg-ink-100 text-ink-500 dark:bg-white/8 dark:text-ink-300">参考 · {message.source}</Badge>
          ) : null}
          {message.error ? (
            <Badge className="bg-amber-500/12 text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-3 w-3" />
              模型失败已降级
            </Badge>
          ) : null}

          {!isUser && message.content ? (
            <div className="flex items-center gap-0.5 opacity-100 transition [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={copy}
                    className="grid h-9 w-9 place-items-center rounded-md text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10"
                    aria-label="复制回复"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </TooltipTrigger>
                <TooltipContent>复制</TooltipContent>
              </Tooltip>
              {isLast && !streaming ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => regenerate()}
                      className="grid h-9 w-9 place-items-center rounded-md text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10"
                      aria-label="重新生成"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>换一种说法</TooltipContent>
                </Tooltip>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </motion.div>
  )
}

export function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-1" aria-label="正在输入">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-current opacity-45"
          style={{ animationDelay: i * 0.14 + 's', animationDuration: '1s' }}
        />
      ))}
    </span>
  )
}
