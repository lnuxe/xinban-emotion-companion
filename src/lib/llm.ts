import type { AppSettings } from './types'

export interface ChatTurn {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export class LLMError extends Error {
  code: string
  hint?: string
  constructor(code: string, message: string, hint?: string) {
    super(message)
    this.code = code
    this.hint = hint
  }
}

/**
 * 认证头。
 * ------------------------------------------------------------
 * 为什么允许「没有 key」：自建代理（proxy/cloudflare-worker）可以把上游密钥放在
 * Worker 的 UPSTREAM_KEY 环境变量里，浏览器端不该再持有任何密钥。
 * 这时如果仍然发送 `Authorization: Bearer `（空值），Worker 侧会把它当成客户端密钥，
 * 于是上游 401 —— 这正是「代理拿不到 key」最常见的成因。
 */
/**
 * 某些模型默认会先输出思维链（reasoning_content），max_tokens 偏小时正文直接是空字符串。
 * 这里按模型名补一个关闭思考的开关，避免被误判成「请求成功但没有回复」。
 * 依据：智谱 GLM-4.5 系列文档的 thinking 参数（见 docs/REFERENCES.md）。
 */
function bodyExtras(model: string): Record<string, unknown> {
  return /^glm-4\.5/i.test(model) ? { thinking: { type: 'disabled' } } : {}
}

function authHeaders(settings: Pick<AppSettings, 'apiKey'>): Record<string, string> {
  const key = settings.apiKey.trim()
  return key ? { Authorization: 'Bearer ' + key } : {}
}

export function endpointOf(settings: Pick<AppSettings, 'baseUrl'>) {
  const base = settings.baseUrl.trim().replace(/\/+$/, '')
  if (!base) throw new LLMError('NO_BASE', '还没有填写接口地址')
  return base + '/chat/completions'
}

function explain(status: number, raw: string): LLMError {
  const snippet = raw.slice(0, 220).replace(/\s+/g, ' ')
  if (status === 401 || status === 403)
    return new LLMError(
      'AUTH',
      '密钥无效或没有该模型权限',
      '三种可能：① Key 没粘贴完整；② 用的是代理地址但代理没有配置服务端密钥（UPSTREAM_KEY）；③ 代理把空的 Authorization 头透传给了上游。',
    )
  if (status === 404)
    return new LLMError('MODEL', '模型或接口地址不存在：' + snippet, '模型名要与平台控制台完全一致，接口地址通常以 /v1 结尾。')
  if (status === 429)
    return new LLMError('RATE', '请求太频繁 / 余额不足', '等 30 秒再试，或到平台确认额度与限流。')
  if (status >= 500) return new LLMError('UPSTREAM', '模型服务暂时不可用：' + snippet, '稍后重试，或先切到演示模式。')
  return new LLMError('HTTP_' + status, '请求失败：' + snippet)
}

interface StreamOptions {
  settings: AppSettings
  messages: ChatTurn[]
  signal: AbortSignal
  onDelta: (chunk: string) => void
}

/** 流式调用 OpenAI 兼容的 /chat/completions，逐 token 回调 */
export async function streamChat({ settings, messages, signal, onDelta }: StreamOptions): Promise<string> {
  const url = endpointOf(settings)
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', ...authHeaders(settings) },
      body: JSON.stringify({
        model: settings.model,
        messages,
        temperature: settings.temperature,
        stream: settings.stream,
        max_tokens: 900,
        ...bodyExtras(settings.model),
      }),
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new LLMError(
      'NETWORK',
      '连不上接口地址：多半是浏览器跨域（CORS）被拦，不是密钥的问题',
      '国内多数厂商（含智谱 open.bigmodel.cn）不返回 CORS 头，浏览器直连必失败。两个办法：① 本机跑 pnpm proxy，接口地址填 http://localhost:8787/v1；② 部署 proxy/cloudflare-worker 后填它的地址。都能让密钥不经过浏览器。',
    )
  }

  if (!res.ok) throw explain(res.status, await res.text().catch(() => ''))

  if (!settings.stream) {
    const data = await res.json()
    const text = data?.choices?.[0]?.message?.content ?? ''
    onDelta(text)
    return text
  }

  const reader = res.body?.getReader()
  if (!reader) throw new LLMError('NO_STREAM', '当前环境无法读取流式响应')
  const decoder = new TextDecoder()
  let buffer = ''
  let full = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const parts = buffer.split('\n')
    buffer = parts.pop() ?? ''
    for (const line of parts) {
      const trimmed = line.trim()
      if (!trimmed || !trimmed.startsWith('data:')) continue
      const payload = trimmed.slice(5).trim()
      if (payload === '[DONE]') continue
      try {
        const json = JSON.parse(payload)
        const choice = json?.choices?.[0]
        const delta: string = choice?.delta?.content ?? choice?.message?.content ?? ''
        if (delta) {
          full += delta
          onDelta(delta)
        }
      } catch {
        /* 厂商偶尔会插入非 JSON 心跳，忽略 */
      }
    }
  }
  return full
}

/** 连接测试：走一次极短的请求，给出可读的诊断结论 */
export async function testConnection(settings: AppSettings): Promise<{ ok: boolean; message: string; detail?: string }> {
  if (!settings.baseUrl) return { ok: false, message: '还没有填接口地址' }
  if (!settings.apiKey && !/workers\.dev|localhost|127\.0\.0\.1|\/\/.*\/(siliconflow|zhipu|deepseek|openai|moonshot)/.test(settings.baseUrl)) {
    return {
      ok: false,
      message: '还没有填 API Key',
      detail: '如果接口地址是自建代理，且代理里已配置服务端密钥，API Key 可以留空。',
    }
  }
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 20000)
  try {
    const url = endpointOf(settings)
    const res = await fetch(url, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', ...authHeaders(settings) },
      body: JSON.stringify({
        model: settings.model,
        messages: [{ role: 'user', content: '回复两个字：你好' }],
        max_tokens: 16,
        stream: false,
        ...bodyExtras(settings.model),
      }),
    })
    if (!res.ok) {
      const err = explain(res.status, await res.text().catch(() => ''))
      return { ok: false, message: err.message, detail: err.hint }
    }
    const data = await res.json()
    const reply = data?.choices?.[0]?.message?.content ?? '（空回复）'
    return { ok: true, message: '连接成功，模型回复：' + reply }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return { ok: false, message: '连接超时（20 秒）' }
    if (e instanceof LLMError) return { ok: false, message: e.message, detail: e.hint }
    return {
      ok: false,
      message: '连不上：' + (e as Error).message,
      detail: '若平台不回 CORS 头，浏览器直连一定失败，请部署 proxy/cloudflare-worker 并把代理地址填入接口地址。',
    }
  } finally {
    clearTimeout(timer)
  }
}
