import { useEffect, useState } from 'react'
import { CheckCircle2, ExternalLink, KeyRound, Loader2, Trash2, XCircle } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { FieldRow, Input } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useApp } from '@/lib/store'
import { PROVIDERS, detectProvider, isProxyEndpoint } from '@/lib/providers'
import { testConnection } from '@/lib/llm'
import { cn } from '@/lib/utils'

export function SettingsDialog() {
  const open = useApp((s) => s.settingsOpen)
  const setUi = useApp((s) => s.setUi)
  const settings = useApp((s) => s.settings)
  const setSettings = useApp((s) => s.setSettings)
  const notify = useApp((s) => s.notify)

  const [draft, setDraft] = useState(settings)
  const [testing, setTesting] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; message: string; detail?: string } | null>(null)

  useEffect(() => {
    if (open) {
      setDraft(settings)
      setResult(null)
    }
  }, [open, settings])

  const provider = PROVIDERS.find((p) => p.id === draft.providerId) ?? PROVIDERS[0]

  const applyProvider = (id: string) => {
    const p = PROVIDERS.find((x) => x.id === id)!
    setDraft((d) => ({
      ...d,
      providerId: id,
      baseUrl: p.baseUrl || d.baseUrl,
      model: p.model || d.model,
    }))
    setResult(null)
  }

  const save = () => {
    setSettings(draft)
    setUi({ settingsOpen: false })
    notify(
      draft.apiKey
        ? '已保存，下一次回复就会走真实模型'
        : isProxyEndpoint(draft.baseUrl)
          ? '已保存，将走代理（密钥由代理持有）'
          : '已保存（当前仍为演示模式）',
    )
  }

  return (
    <Dialog open={open} onOpenChange={(v) => setUi({ settingsOpen: v })}>
      <DialogContent>
        <div className="mb-5 flex items-start gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-500/12 text-brand-600 dark:text-brand-300">
            <KeyRound className="h-4 w-4" />
          </span>
          <div>
            <DialogTitle>接入大模型</DialogTitle>
            <DialogDescription>
              密钥只保存在本机浏览器（localStorage / sessionStorage），不会写到任何服务器。心伴没有后端。
            </DialogDescription>
          </div>
        </div>

        <div className="space-y-4">
          <FieldRow label="平台" hint={provider.hint}>
            <Select value={draft.providerId} onValueChange={applyProvider}>
              <SelectTrigger>
                <SelectValue placeholder="选择平台" />
              </SelectTrigger>
              <SelectContent>
                {PROVIDERS.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                    {p.needsProxy ? '（需代理）' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldRow>

          <FieldRow
            label={isProxyEndpoint(draft.baseUrl) ? 'API Key（走代理可留空）' : 'API Key'}
            hint={
              provider.applyUrl ? (
                <a
                  href={provider.applyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-brand-600 hover:underline dark:text-brand-300"
                >
                  去哪里申请：{provider.applyLabel}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : undefined
            }
          >
            <Input
              type="password"
              autoComplete="off"
              placeholder="粘贴密钥，例如 sk-..."
              value={draft.apiKey}
              onChange={(e) => setDraft({ ...draft, apiKey: e.target.value.trim() })}
            />
            {isProxyEndpoint(draft.baseUrl) ? (
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-400">
                这个地址是自建代理。代理里配置了 UPSTREAM_KEY 时这里留空即可——浏览器不持有任何密钥；
                留空却报 401，说明代理没读到密钥（重新 deploy 或检查变量名）。
              </p>
            ) : null}
          </FieldRow>

          <div className="grid gap-4 sm:grid-cols-2">
            <FieldRow label="接口地址（OpenAI 兼容）">
              <Input
                value={draft.baseUrl}
                placeholder="https://api.siliconflow.cn/v1"
                onChange={(e) => {
                  const baseUrl = e.target.value
                  setDraft({ ...draft, baseUrl, providerId: detectProvider(baseUrl) })
                }}
              />
            </FieldRow>
            <FieldRow label="模型名">
              <Input
                value={draft.model}
                placeholder="Qwen/Qwen3-8B"
                onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              />
            </FieldRow>
          </div>

          <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-muted))]/60 p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[12.5px] font-semibold text-ink-700 dark:text-ink-100">温度 {draft.temperature.toFixed(1)}</p>
                <p className="text-[10.5px] text-ink-400">越低越稳定克制，越高越有温度也越发散。陪伴场景 0.7–0.9 比较合适。</p>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={1.3}
              step={0.1}
              value={draft.temperature}
              onChange={(e) => setDraft({ ...draft, temperature: Number(e.target.value) })}
              className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink-200 accent-brand-500 dark:bg-white/15"
              aria-label="温度"
            />
          </div>

          <ToggleRow
            title="流式输出"
            desc="逐字显示，感觉像在说话；关掉则一次性返回。"
            checked={draft.stream}
            onChange={(v) => setDraft({ ...draft, stream: v })}
          />
          <ToggleRow
            title="密钥仅在本次会话有效"
            desc="使用 sessionStorage，关闭标签页即清除。公用电脑建议打开。"
            checked={draft.sessionOnlyKey}
            onChange={(v) => setDraft({ ...draft, sessionOnlyKey: v })}
          />
          <ToggleRow
            title="模型失败时自动降级为演示"
            desc="网络或额度出问题时，用本地语料继续对话，不中断陪伴。"
            checked={draft.demoFallback}
            onChange={(v) => setDraft({ ...draft, demoFallback: v })}
          />
          <ToggleRow
            title="严格危机识别"
            desc="关键词 + 分级规则全量开启；关闭后只对明确的自杀意图触发安全分支。"
            checked={draft.safetyMode === 'strict'}
            onChange={(v) => setDraft({ ...draft, safetyMode: v ? 'strict' : 'relaxed' })}
          />
        </div>

        {result ? (
          <div
            className={cn(
              'mt-4 flex items-start gap-2 rounded-xl px-3 py-2.5 text-[12px] leading-relaxed',
              result.ok
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
            )}
          >
            {result.ok ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
            <div>
              <p className="font-medium">{result.message}</p>
              {result.detail ? <p className="mt-0.5 opacity-80">{result.detail}</p> : null}
            </div>
          </div>
        ) : null}

        <div className="mt-5 flex items-center gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              setTesting(true)
              setResult(null)
              const r = await testConnection(draft)
              setResult(r)
              setTesting(false)
            }}
            disabled={testing}
            className="gap-1.5"
          >
            {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            测试连接
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setDraft({ ...draft, apiKey: '' })
              setSettings({ ...settings, apiKey: '' })
              notify('已清除本机密钥', 'warn')
            }}
            className="gap-1.5 text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            清除密钥
          </Button>
          <Button variant="primary" onClick={save} className="ml-auto px-5">
            保存并启用
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ToggleRow({
  title,
  desc,
  checked,
  onChange,
}: {
  title: string
  desc: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[12.5px] font-semibold text-ink-700 dark:text-ink-100">{title}</p>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-400">{desc}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={title} className="mt-1" />
    </div>
  )
}
