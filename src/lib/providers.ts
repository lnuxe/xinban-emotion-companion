export interface ProviderPreset {
  id: string
  label: string
  baseUrl: string
  model: string
  /** 浏览器直连是否需要代理（true = 该平台不回 CORS 头） */
  needsProxy?: boolean
  hint: string
  applyUrl?: string
  applyLabel?: string
}

export const PROVIDERS: ProviderPreset[] = [
  {
    id: 'siliconflow',
    label: '硅基流动 SiliconFlow',
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'Qwen/Qwen3-8B',
    hint: '注册送 2000 万 token，浏览器可直连（已确认返回 Access-Control-Allow-Origin: *）。',
    applyUrl: 'https://cloud.siliconflow.cn/account/ak',
    applyLabel: '硅基流动控制台',
  },
  {
    id: 'zhipu',
    label: '智谱 GLM',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    model: 'glm-4.5-flash',
    needsProxy: true,
    hint: 'glm-4.5-flash 永久免费。该域名不回 CORS 头，纯静态站点需自建代理（见 proxy/cloudflare-worker）。',
    applyUrl: 'https://open.bigmodel.cn/usercenter/apikeys',
    applyLabel: '智谱开放平台',
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat',
    hint: '需账户余额。浏览器可直连（回显 Origin）。',
    applyUrl: 'https://platform.deepseek.com/api_keys',
    applyLabel: 'DeepSeek 控制台',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    hint: '浏览器可直连。密钥会暴露在前端，建议仅在个人设备使用。',
    applyUrl: 'https://platform.openai.com/api-keys',
    applyLabel: 'OpenAI 控制台',
  },
  {
    id: 'moonshot',
    label: '月之暗面 Kimi',
    baseUrl: 'https://api.moonshot.cn/v1',
    model: 'moonshot-v1-8k',
    hint: 'OpenAI 兼容接口，模型名以控制台为准。',
    applyUrl: 'https://platform.moonshot.cn/console/api-keys',
    applyLabel: 'Kimi 控制台',
  },
  {
    id: 'worker',
    label: '自建代理（Cloudflare Worker）',
    baseUrl: 'https://xinban-proxy.你的账号.workers.dev/siliconflow/v1',
    model: 'Qwen/Qwen3-8B',
    hint: '部署 proxy/cloudflare-worker 后填这里。若 Worker 里配置了 UPSTREAM_KEY，上面的 API Key 可以留空——密钥只在服务端，浏览器不持有。',
  },
  {
    id: 'custom',
    label: '自定义（OpenAI 兼容）',
    baseUrl: '',
    model: '',
    hint: '任何兼容 /chat/completions 的网关都可以，包括自建 One-API、Cloudflare Worker 代理。',
  },
]

export function detectProvider(baseUrl: string): string {
  if (!baseUrl) return 'custom'
  if (baseUrl.includes('bigmodel.cn')) return 'zhipu'
  if (baseUrl.includes('siliconflow')) return 'siliconflow'
  if (baseUrl.includes('deepseek')) return 'deepseek'
  if (baseUrl.includes('openai.com')) return 'openai'
  if (baseUrl.includes('moonshot')) return 'moonshot'
  if (baseUrl.includes('workers.dev') || baseUrl.includes('/siliconflow/') || baseUrl.includes('/zhipu/'))
    return 'worker'
  return 'custom'
}

/** 开发态代理前缀：pnpm dev 时把厂商域名换成本地 /llm/* 路径，绕开 CORS */
export const DEV_PROXY_MAP: Record<string, string> = {
  'https://open.bigmodel.cn/api/paas/v4': '/llm/zhipu/api/paas/v4',
  'https://api.siliconflow.cn/v1': '/llm/siliconflow/v1',
  'https://api.deepseek.com': '/llm/deepseek',
}

/** 这些地址不需要 API Key：自建代理可以在服务端持有密钥 */
export function isProxyEndpoint(baseUrl: string) {
  return /workers\.dev|localhost|127\.0\.0\.1|\/(siliconflow|zhipu|deepseek|openai|moonshot)\//.test(baseUrl)
}
