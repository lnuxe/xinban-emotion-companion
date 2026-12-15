import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Heart,
  MessageSquarePlus,
  Search,
  Settings,
  LifeBuoy,
  Wind,
  Trash2,
  Pencil,
  Sun,
  Moon,
  Sparkles,
  Download,
  Compass,
  ClipboardList,
  Wrench,
  MessagesSquare,
} from 'lucide-react'
import { useApp } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { cn, timeLabel } from '@/lib/utils'
import { EMOTIONS } from '@/data/emotions'
import { downloadMarkdown, toMarkdown } from '@/lib/export'

const NAV = [
  { id: 'chat' as const, label: '对话', icon: MessagesSquare, hint: '' },
  { id: 'concerns' as const, label: '困境地图', icon: Compass, hint: '27' },
  { id: 'assess' as const, label: '自评量表', icon: ClipboardList, hint: '3' },
  { id: 'tools' as const, label: '练习工具', icon: Wrench, hint: '8' },
  { id: 'help' as const, label: '求助路径', icon: LifeBuoy, hint: '' },
]

function useThemeToggle() {
  const settings = useApp((s) => s.settings)
  const setSettings = useApp((s) => s.setSettings)
  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  const toggle = () => setSettings({ theme: isDark ? 'light' : 'dark' })
  return { isDark, toggle }
}

export function Sidebar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const sessions = useApp((s) => s.sessions)
  const currentId = useApp((s) => s.currentId)
  const newSession = useApp((s) => s.newSession)
  const selectSession = useApp((s) => s.selectSession)
  const removeSession = useApp((s) => s.removeSession)
  const renameSession = useApp((s) => s.renameSession)
  const setUi = useApp((s) => s.setUi)
  const notify = useApp((s) => s.notify)
  const view = useApp((s) => s.view)
  const setView = useApp((s) => s.setView)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const { isDark, toggle } = useThemeToggle()

  const filtered = useMemo(() => {
    const q = query.trim()
    if (!q) return sessions
    return sessions.filter((s) => s.title.includes(q))
  }, [sessions, query])

  const groups = useMemo(() => {
    const today: typeof filtered = []
    const earlier: typeof filtered = []
    const startOfDay = new Date().setHours(0, 0, 0, 0)
    for (const s of filtered) (s.updatedAt >= startOfDay ? today : earlier).push(s)
    return [
      { label: '今天', items: today },
      { label: '更早', items: earlier },
    ].filter((g) => g.items.length)
  }, [filtered])

  return (
    <aside className="flex h-full w-full flex-col gap-3 p-3">
      <div className="flex items-center gap-2 px-1 pt-1">
        <div className="grid h-9 w-9 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-peach-400 text-white shadow-lg shadow-brand-600/25">
          <Heart className="h-[18px] w-[18px]" fill="currentColor" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[14px] font-semibold tracking-tight text-ink-800 dark:text-white">心伴</p>
          <p className="truncate text-[11px] text-ink-400">浙江农林大学 · 心理疏导</p>
        </div>
        <button
          onClick={toggle}
          className="ml-auto rounded-lg p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10 dark:hover:text-white"
          aria-label={isDark ? '切换到浅色模式' : '切换到深色模式'}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      <nav className="space-y-0.5">
        {NAV.map((n) => {
          const active = view === n.id
          return (
            <button
              key={n.id}
              onClick={() => {
                setView(n.id)
                if (n.id === 'chat' && !currentId) void newSession()
              }}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[12.5px] transition',
                active
                  ? 'bg-brand-500/12 font-medium text-brand-800 dark:bg-brand-500/18 dark:text-brand-100'
                  : 'text-ink-600 hover:bg-ink-100/80 dark:text-ink-300 dark:hover:bg-white/6',
              )}
              aria-current={active ? 'page' : undefined}
            >
              <n.icon className="h-4 w-4 shrink-0" />
              {n.label}
              {n.hint ? <span className="ml-auto text-[9.5px] text-ink-400">{n.hint}</span> : null}
            </button>
          )
        })}
      </nav>

      <Button
        variant="primary"
        size="md"
        className="w-full justify-start"
        onClick={() => {
          setView('chat')
          void newSession()
        }}
      >
        <MessageSquarePlus className="h-4 w-4" />
        新的对话
      </Button>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索对话"
          className="h-9 w-full rounded-xl border border-transparent bg-ink-100/70 pl-8 pr-3 text-[12.5px] text-ink-700 outline-none transition placeholder:text-ink-400 focus:border-brand-300 focus:bg-[rgb(var(--surface))] dark:bg-white/6 dark:text-white"
        />
      </div>

      <div className="-mr-1 flex-1 space-y-4 overflow-y-auto pr-1">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="px-2 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">{g.label}</p>
            <ul className="space-y-0.5">
              <AnimatePresence initial={false}>
                {g.items.map((s) => {
                  const active = s.id === currentId
                  const emotion = s.lastEmotion ? EMOTIONS[s.lastEmotion] : null
                  return (
                    <motion.li
                      key={s.id}
                      layout
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="group relative"
                    >
                      {editing === s.id ? (
                        <input
                          autoFocus
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          onBlur={() => {
                            renameSession(s.id, draft)
                            setEditing(null)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              renameSession(s.id, draft)
                              setEditing(null)
                            }
                            if (e.key === 'Escape') setEditing(null)
                          }}
                          className="h-9 w-full rounded-lg border border-brand-300 bg-[rgb(var(--surface))] px-2.5 text-[12.5px] outline-none"
                        />
                      ) : (
                        <button
                          onClick={() => selectSession(s.id)}
                          className={cn(
                            'flex w-full items-center gap-2 rounded-lg px-2.5 py-[7px] text-left text-[12.5px] transition',
                            active
                              ? 'bg-brand-500/12 font-medium text-brand-800 dark:bg-brand-500/18 dark:text-brand-100'
                              : 'text-ink-600 hover:bg-ink-100/80 dark:text-ink-300 dark:hover:bg-white/6',
                          )}
                        >
                          <span className="shrink-0 text-ink-400">
              <Icon name={emotion ? emotion.icon : 'chat'} className="h-3.5 w-3.5" />
            </span>
                          <span className="min-w-0 flex-1 truncate">{s.title}</span>
                          <span className="shrink-0 text-[10px] text-ink-400 opacity-0 group-hover:opacity-0">
                            {timeLabel(s.updatedAt)}
                          </span>
                        </button>
                      )}
                      <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                        <button
                          className="rounded-md p-1 text-ink-400 hover:bg-ink-200/70 hover:text-ink-700 dark:hover:bg-white/10"
                          onClick={() => {
                            setEditing(s.id)
                            setDraft(s.title)
                          }}
                          aria-label="重命名对话"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          className="rounded-md p-1 text-ink-400 hover:bg-rose-500/12 hover:text-rose-600"
                          onClick={() => removeSession(s.id)}
                          aria-label="删除对话"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>
          </div>
        ))}
        {!filtered.length ? (
          <p className="px-2 pt-6 text-center text-[12px] text-ink-400">没有匹配的对话</p>
        ) : null}
      </div>

      <div className="space-y-1 border-t border-[rgb(var(--border))] pt-2.5">
        <SideButton
          icon={<Download className="h-4 w-4" />}
          label="导出这轮对话"
          onClick={() => {
            const session = sessions.find((s) => s.id === currentId)
            const msgs = useApp.getState().messages.filter((m) => m.role !== 'system')
            if (!session || !msgs.length) {
              notify('这轮对话还没有内容', 'warn')
              return
            }
            downloadMarkdown(session.title, toMarkdown(session, msgs))
            notify('已导出 Markdown')
          }}
        />
        <SideButton icon={<Wind className="h-4 w-4" />} label="呼吸与着陆" onClick={() => setUi({ breathingOpen: true })} />
        <SideButton icon={<LifeBuoy className="h-4 w-4" />} label="危机资源" onClick={() => setUi({ resourcesOpen: true })} />
        <SideButton icon={<Settings className="h-4 w-4" />} label="模型设置" onClick={onOpenSettings} />
        <div className="mt-1 flex items-start gap-1.5 rounded-xl bg-ink-100/60 px-2.5 py-2 text-[10.5px] leading-relaxed text-ink-400 dark:bg-white/5">
          <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
          <span>心伴不是心理治疗。密钥与对话只存在你的浏览器。</span>
        </div>
        <a
          href="https://github.com/lnuxe/xinban-emotion-companion"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] text-ink-400 transition hover:text-ink-700 dark:hover:text-white"
        >
          <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5 fill-current">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.19 0 .21.15.46.55.38A7.99 7.99 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
          </svg>
          开源 · 在 GitHub 查看源码
        </a>
      </div>
    </aside>
  )
}

function SideButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] text-ink-500 transition hover:bg-ink-100/80 hover:text-ink-800 dark:text-ink-300 dark:hover:bg-white/6 dark:hover:text-white"
    >
      {icon}
      {label}
    </button>
  )
}
