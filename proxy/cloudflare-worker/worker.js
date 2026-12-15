/**
 * 心伴模型代理 · Cloudflare Worker
 * ------------------------------------------------------------
 * 用来给「不回 CORS 头的平台」（如智谱 open.bigmodel.cn）加一层中转。
 * 部署后把 Worker 地址填进心伴的「接口地址」，例如：
 *   https://xinban-proxy.your-name.workers.dev/api/paas/v4
 *
 * 安全模型：
 *  - 默认不保存任何密钥，密钥由浏览器每次带 Authorization 头传入；
 *  - 也可以设置环境变量 UPSTREAM_KEY，让密钥只存在 Worker 侧（推荐公开部署时使用）；
 *  - 只允许透传到 ALLOWED_HOSTS 白名单，避免被当成开放代理；
 *  - 不做任何日志落盘，不写请求体。
 */

const ALLOWED_HOSTS = [
  'open.bigmodel.cn',
  'api.siliconflow.cn',
  'api.deepseek.com',
  'api.openai.com',
  'api.moonshot.cn',
];

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

/** 从路径里推断上游：/zhipu/api/paas/v4/chat/completions → https://open.bigmodel.cn/api/paas/v4/chat/completions */
function resolveUpstream(pathname) {
  const table = [
    { prefix: '/zhipu', host: 'open.bigmodel.cn' },
    { prefix: '/siliconflow', host: 'api.siliconflow.cn' },
    { prefix: '/deepseek', host: 'api.deepseek.com' },
    { prefix: '/openai', host: 'api.openai.com' },
    { prefix: '/moonshot', host: 'api.moonshot.cn' },
  ]
  const hit = table.find((t) => pathname.startsWith(t.prefix))
  if (!hit) return null
  return { host: hit.host, path: pathname.slice(hit.prefix.length) }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS })
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'only POST' }), {
        status: 405,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    const url = new URL(request.url)
    const target = resolveUpstream(url.pathname)
    if (!target || !ALLOWED_HOSTS.includes(target.host)) {
      return new Response(JSON.stringify({ error: 'upstream not allowed', path: url.pathname }), {
        status: 400,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    const headers = new Headers()
    headers.set('Content-Type', 'application/json')
    const auth = env.UPSTREAM_KEY ? 'Bearer ' + env.UPSTREAM_KEY : request.headers.get('Authorization')
    if (!auth) {
      return new Response(JSON.stringify({ error: 'missing Authorization' }), {
        status: 401,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }
    headers.set('Authorization', auth)

    const upstream = 'https://' + target.host + target.path + url.search
    const res = await fetch(upstream, {
      method: 'POST',
      headers,
      body: request.body,
    })

    const out = new Headers(res.headers)
    for (const [k, v] of Object.entries(CORS)) out.set(k, v)
    out.delete('content-encoding')
    out.delete('content-length')

    return new Response(res.body, { status: res.status, headers: out })
  },
}
