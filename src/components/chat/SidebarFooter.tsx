import { Download, Wind, LifeBuoy, Settings, Sparkles } from 'lucide-react'
import { useApp } from '@/lib/store'
import { downloadMarkdown, toMarkdown } from '@/lib/export'

/**
 * 侧栏底部：导出、呼吸、热线、设置。
 * 单独成文件是为了让 Sidebar 保持在 250 行以内（AGENTS §4），
 * 并且抽屉里底部要跟着安全区走，逻辑集中在这里更好改。
 */
export function SidebarFooter({
  onOpenSettings,
  inDrawer = false,
}: {
  onOpenSettings: () => void
  /** 抽屉形态下，打开模态框要同步关抽屉：否则 Radix 会把新对话框标成 aria-hidden，叠在一起 */
  inDrawer?: boolean
}) {
  const notify = useApp((s) => s.notify)
  const setUi = useApp((s) => s.setUi)
  const sessions = useApp((s) => s.sessions)
  const currentId = useApp((s) => s.currentId)

  const openModal = (patch: { breathingOpen?: boolean; resourcesOpen?: boolean }) => {
    setUi(inDrawer ? { ...patch, sidebarOpen: false } : patch)
  }

  const exportCurrent = () => {
    const session = sessions.find((s) => s.id === currentId)
    const msgs = useApp.getState().messages.filter((m) => m.role !== 'system')
    if (!session || !msgs.length) {
      notify('这轮对话还没有内容，先说一句再导出', 'warn')
      return
    }
    downloadMarkdown(session.title, toMarkdown(session, msgs))
    notify('已导出 Markdown')
  }

  return (
    <div className="space-y-1 border-t border-[rgb(var(--border))] pt-2.5">
      <SideButton icon={<Download className="h-4 w-4" />} label="导出这轮对话" onClick={exportCurrent} />
      <SideButton
        icon={<Wind className="h-4 w-4" />}
        label="呼吸与着陆"
        onClick={() => openModal({ breathingOpen: true })}
      />
      <SideButton
        icon={<LifeBuoy className="h-4 w-4" />}
        label="危机资源"
        onClick={() => openModal({ resourcesOpen: true })}
      />
      <SideButton icon={<Settings className="h-4 w-4" />} label="模型设置" onClick={onOpenSettings} />
      <div className="mt-1 flex items-start gap-1.5 rounded-xl bg-ink-100/60 px-2.5 py-2 text-[10.5px] leading-relaxed text-ink-400 dark:bg-white/5">
        <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
        <span>心伴不是心理治疗。密钥与对话只存在你的浏览器。</span>
      </div>
      <a
        href="https://github.com/lnuxe/xinban-emotion-companion"
        target="_blank"
        rel="noreferrer"
        className="flex min-h-10 items-center gap-2 rounded-lg px-2.5 text-[11px] text-ink-400 transition hover:text-ink-700 dark:hover:text-white"
      >
        <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5 fill-current">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.19 0 .21.15.46.55.38A7.99 7.99 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
        </svg>
        开源 · 在 GitHub 查看源码
      </a>
    </div>
  )
}

function SideButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-[12.5px] text-ink-500 transition hover:bg-ink-100/80 hover:text-ink-800 dark:text-ink-300 dark:hover:bg-white/6 dark:hover:text-white"
    >
      {icon}
      {label}
    </button>
  )
}
