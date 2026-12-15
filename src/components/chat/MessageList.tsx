import { useEffect, useMemo, useRef } from 'react'
import { AnimatePresence } from 'motion/react'
import { useApp } from '@/lib/store'
import { MessageItem } from './MessageItem'
import { Welcome } from './Welcome'

export function MessageList({ onPick }: { onPick: (text: string) => void }) {
  const messages = useApp((s) => s.messages)
  const streaming = useApp((s) => s.streaming)
  const scroller = useRef<HTMLDivElement>(null)
  const stick = useRef(true)

  const visible = useMemo(() => messages.filter((m) => m.role !== 'system'), [messages])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const onScroll = () => {
      stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const el = scroller.current
    if (!el || !stick.current) return
    // 空态（欢迎页）比视口高，滚到底会把「嗨，我是心伴」推出屏幕，所以不滚
    if (messages.filter((m) => m.role !== 'system').length === 0) return
    el.scrollTo({ top: el.scrollHeight, behavior: messages.length > 1 ? 'smooth' : 'auto' })
  }, [messages, streaming])

  return (
    <div ref={scroller} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
      {visible.length === 0 ? (
        <Welcome onPick={onPick} />
      ) : (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-3 pb-6 pt-4 sm:gap-5 sm:px-4 sm:pt-6">
          <AnimatePresence initial={false}>
            {visible.map((m, i) => (
              <MessageItem key={m.id} message={m} isLast={i === visible.length - 1} />
            ))}
          </AnimatePresence>
          <div className="h-2" />
        </div>
      )}
    </div>
  )
}
