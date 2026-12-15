import { useEffect } from 'react'
import { Menu, MessageSquarePlus, Settings2, Sparkles, LifeBuoy } from 'lucide-react'
import { AmbientBackground } from '@/components/chat/AmbientBackground'
import { Sidebar } from '@/components/chat/Sidebar'
import { MessageList } from '@/components/chat/MessageList'
import { Composer } from '@/components/chat/Composer'
import { MoodRail } from '@/components/chat/MoodRail'
import { SettingsDialog } from '@/components/chat/SettingsDialog'
import { ResourcesDialog } from '@/components/chat/ResourcesDialog'
import { BreathingDialog } from '@/components/chat/BreathingDialog'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'
import { useApp } from '@/lib/store'
import { isProxyEndpoint } from '@/lib/providers'
import { ConcernsView } from '@/components/views/ConcernsView'
import { AssessView } from '@/components/views/AssessView'
import { ToolkitView } from '@/components/views/ToolkitView'
import { HelpView } from '@/components/views/HelpView'

/**
 * 把 visualViewport 的高度写进 CSS 变量。
 * iOS 键盘弹起时不改布局视口，只有 visualViewport 变矮；
 * #root 用 var(--app-height) 跟着缩，输入区才不会被键盘顶到屏幕外。
 */
function useVisualViewportHeight() {
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const apply = () => {
      document.documentElement.style.setProperty('--app-height', Math.round(vv.height) + 'px')
    }
    apply()
    vv.addEventListener('resize', apply)
    vv.addEventListener('scroll', apply)
    return () => {
      vv.removeEventListener('resize', apply)
      vv.removeEventListener('scroll', apply)
      document.documentElement.style.removeProperty('--app-height')
    }
  }, [])
}

const VIEW_TITLE: Record<string, string> = {
  chat: '',
  concerns: '困境地图',
  assess: '自评量表',
  tools: '练习工具',
  help: '求助路径',
}

export default function App() {
  const ready = useApp((s) => s.ready)
  const hydrate = useApp((s) => s.hydrate)
  const send = useApp((s) => s.send)
  const newSession = useApp((s) => s.newSession)
  const setUi = useApp((s) => s.setUi)
  const sidebarOpen = useApp((s) => s.sidebarOpen)
  const settings = useApp((s) => s.settings)
  const sessions = useApp((s) => s.sessions)
  const currentId = useApp((s) => s.currentId)
  const sessions_ = sessions.find((s) => s.id === currentId)
  const streaming = useApp((s) => s.streaming)
  const statusText = useApp((s) => s.statusText)
  const view = useApp((s) => s.view)

  useVisualViewportHeight()

  useEffect(() => {
    void hydrate()
  }, [hydrate])

  // 主题跟随设置：system 时监听系统偏好
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [settings.theme])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey
      if (meta && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        void newSession()
      }
      if (meta && e.key === ',') {
        e.preventDefault()
        setUi({ settingsOpen: true })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [newSession, setUi])

  // 三态：直连 BYOK（有 Key）/ 代理持 Key（地址是代理，Key 可空）/ 演示
  const configured = Boolean(settings.baseUrl) && (Boolean(settings.apiKey) || isProxyEndpoint(settings.baseUrl))

  return (
    <TooltipProvider delayDuration={300}>
      <AmbientBackground />
      <div className="flex h-full w-full overflow-hidden">
        <div className="hidden w-[248px] shrink-0 border-r border-[rgb(var(--border))] bg-[rgb(var(--surface))]/55 backdrop-blur-xl lg:block xl:w-[272px]">
          <Sidebar onOpenSettings={() => setUi({ settingsOpen: true })} />
        </div>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex h-[calc(3.5rem+env(safe-area-inset-top))] shrink-0 items-center gap-1.5 border-b border-[rgb(var(--border))]/70 bg-[rgb(var(--surface))]/55 px-2 pt-[env(safe-area-inset-top)] backdrop-blur-xl sm:gap-2 sm:px-4">
            <Button
              variant="ghost"
              className="h-10 w-10 shrink-0 lg:hidden"
              onClick={() => setUi({ sidebarOpen: true })}
              aria-label="打开对话列表"
            >
              <Menu className="h-4 w-4" />
            </Button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-ink-700 dark:text-ink-100">
                {view === 'chat' ? (sessions_?.title ?? '新的对话') : VIEW_TITLE[view]}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span
                  className={
                    'h-1.5 w-1.5 rounded-full ' +
                    (streaming
                      ? 'animate-pulse bg-brand-500'
                      : configured
                        ? 'bg-emerald-500'
                        : 'bg-amber-400')
                  }
                />
                <p className="truncate text-[10.5px] text-ink-400">
                  {streaming ? statusText || '正在生成…' : configured ? '已接入 ' + settings.model : '本地演示模式'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-10 w-10 shrink-0 lg:hidden"
                    onClick={() => newSession()}
                    aria-label="新对话"
                  >
                    <MessageSquarePlus className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>新对话 ⌘K</TooltipContent>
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
                <TooltipContent>危机资源</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-10 w-10 shrink-0"
                    onClick={() => setUi({ settingsOpen: true })}
                    aria-label="模型设置"
                  >
                    <Settings2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>模型设置 ⌘,</TooltipContent>
              </Tooltip>
              {!configured ? (
                <Button
                  variant="soft"
                  size="sm"
                  className="ml-1 hidden min-h-10 gap-1.5 sm:inline-flex"
                  onClick={() => setUi({ settingsOpen: true })}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  接入模型
                </Button>
              ) : null}
            </div>
          </header>

          {view === 'chat' ? (
            <>
              {ready ? <MessageList onPick={send} /> : <div className="flex-1" />}
              <Composer onSend={send} />
            </>
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {view === 'concerns' ? <ConcernsView /> : null}
              {view === 'assess' ? <AssessView /> : null}
              {view === 'tools' ? <ToolkitView /> : null}
              {view === 'help' ? <HelpView /> : null}
            </div>
          )}
        </main>

        {view === 'chat' ? (
          <div className="hidden w-[304px] shrink-0 border-l border-[rgb(var(--border))] bg-[rgb(var(--surface))]/45 backdrop-blur-xl xl:block">
            <MoodRail />
          </div>
        ) : null}
      </div>

      <Dialog open={sidebarOpen} onOpenChange={(v) => setUi({ sidebarOpen: v })}>
        <DialogContent
          side="left"
          className="p-0 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]"
        >
          <DialogTitle className="sr-only">对话列表与导航</DialogTitle>
          <Sidebar inDrawer onOpenSettings={() => setUi({ settingsOpen: true, sidebarOpen: false })} />
        </DialogContent>
      </Dialog>

      <SettingsDialog />
      <ResourcesDialog />
      <BreathingDialog />
      <Toaster />
    </TooltipProvider>
  )
}
