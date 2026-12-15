import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Heart,
  MessageSquarePlus,
  Search,
  Pencil,
  Trash2,
  Sun,
  Moon,
  Compass,
  ClipboardList,
  Wrench,
  MessagesSquare,
  LifeBuoy,
} from 'lucide-react'
import { useApp } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'
import { EMOTIONS } from '@/data/emotions'
import { SidebarFooter } from './SidebarFooter'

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

/**
 * inDrawer：< lg 时作为左侧抽屉渲染。抽屉右上角是 Dialog 自带的关闭按钮，
 * 所以头部留出 pr-10，避免主题开关被压在关闭按钮底下。
 */
export function Sidebar({ onOpenSettings, inDrawer = false }: { onOpenSettings: () => void; inDrawer?: boolean }) {
  const sessions = useApp((s) => s.sessions)
  const currentId = useApp((s) => s.currentId)
  const newSession = useApp((s) => s.newSession)
  const selectSession = useApp((s) => s.selectSession)
  const removeSession = useApp((s) => s.removeSession)
  const renameSession = useApp((s) => s.renameSession)
  const view = useApp((s) => s.view)
  const setView = useApp((s) => s.setView)
  const setUi = useApp((s) => s.setUi)
  // 抽屉是浮层：点完导航必须收起来，否则新页面被压在遮罩下面
  const closeDrawer = () => {
    if (inDrawer) setUi({ sidebarOpen: false })
  }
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

  const navItemClass = (active: boolean) =>
    cn(
      'flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-[12.5px] transition',
      active
        ? 'bg-brand-500/12 font-medium text-brand-800 dark:bg-brand-500/18 dark:text-brand-100'
        : 'text-ink-600 hover:bg-ink-100/80 dark:text-ink-300 dark:hover:bg-white/6',
    )

  return (
    <aside className="flex h-full min-h-0 w-full flex-col gap-2.5 p-3">
      <div className={cn('flex items-center gap-2 px-1 pt-1', inDrawer && 'pr-10')}>
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-peach-400 text-white shadow-lg shadow-brand-600/25">
          <Heart className="h-[18px] w-[18px]" fill="currentColor" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold tracking-tight text-ink-800 dark:text-white">心伴</p>
          <p className="truncate text-[11px] text-ink-400">浙江农林大学 · 心理疏导</p>
        </div>
        <button
          onClick={toggle}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10 dark:hover:text-white"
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
                closeDrawer()
              }}
              className={navItemClass(active)}
              aria-current={active ? 'page' : undefined}
            >
              <n.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{n.label}</span>
              {n.hint ? <span className="ml-auto text-[9.5px] text-ink-400">{n.hint}</span> : null}
            </button>
          )
        })}
      </nav>

      <Button
        variant="primary"
        size="md"
        className="min-h-10 w-full justify-start"
        onClick={() => {
          setView('chat')
          void newSession()
          closeDrawer()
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
          aria-label="搜索对话"
          className="h-10 w-full rounded-xl border border-transparent bg-ink-100/70 pl-8 pr-3 text-[12.5px] text-ink-700 outline-none transition placeholder:text-ink-400 focus:border-brand-300 focus:bg-[rgb(var(--surface))] dark:bg-white/6 dark:text-white"
        />
      </div>

      <div className="-mr-1 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain pr-1">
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
                      className="group flex items-center gap-0.5"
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
                          aria-label="重命名对话"
                          className="h-10 min-w-0 flex-1 rounded-lg border border-brand-300 bg-[rgb(var(--surface))] px-2.5 text-[12.5px] outline-none"
                        />
                      ) : (
                        <button
                          onClick={() => {
                            selectSession(s.id)
                            closeDrawer()
                          }}
                          className={cn(navItemClass(active), 'min-w-0 flex-1 text-left')}
                        >
                          <span className="shrink-0 text-ink-400">
                            <Icon name={emotion ? emotion.icon : 'chat'} className="h-3.5 w-3.5" />
                          </span>
                          <span className="min-w-0 flex-1 truncate">{s.title}</span>
                        </button>
                      )}
                      {/* 触屏没有 hover：默认常驻，只有精确指针才收起，hover/聚焦时再出现 */}
                      <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
                        <button
                          className="grid h-10 w-9 place-items-center rounded-md text-ink-400 transition hover:bg-ink-200/70 hover:text-ink-700 dark:hover:bg-white/10"
                          onClick={() => {
                            setEditing(s.id)
                            setDraft(s.title)
                          }}
                          aria-label="重命名对话"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          className="grid h-10 w-9 place-items-center rounded-md text-ink-400 transition hover:bg-rose-500/12 hover:text-rose-600"
                          onClick={() => removeSession(s.id)}
                          aria-label="删除对话"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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

      <div className="shrink-0 pb-[env(safe-area-inset-bottom)]">
        <SidebarFooter onOpenSettings={onOpenSettings} inDrawer={inDrawer} />
      </div>
    </aside>
  )
}
