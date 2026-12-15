/**
 * 心伴模型代理 · Cloudflare Worker
 * ------------------------------------------------------------
 * 解决两件事：
 *  1) 某些平台（如智谱 open.bigmodel.cn）不回 CORS 头，浏览器直连必失败；
 *  2) 公开部署时不想让任何人的 Key 出现在浏览器（也不希望站点自己的 Key 被白嫖）。
 *
 * 部署后把下面两种地址之一填进「接口地址」：
 *   BYOK 模式（Key 由浏览器带）： https://<worker>/siliconflow/v1
 *   服务端 Key 模式（Key 只在 Worker）： https://<worker>/siliconflow/v1
 *     并在 wrangler secret put UPSTREAM_KEY 里放密钥，此时前端「API Key」留空即可。
 *
 * 安全模型（对应 AGENTS.md §1.4「密钥不出本机」的例外说明，见 README）：
 *  - 只转发到 ALLOWED_HOSTS 白名单，路径必须是 /<prefix>/...，不能自定义任意域名；
 *  - 不落盘、不打印请求体、不把 Authorization 写进日志；
 *  - 只转发 Content-Type，其余客户端头一律丢弃（含 Cookie、X-Forwarded-*）；
 *  - 按 IP 做每分钟限流，超出返回 429（内存计数，按实例生效）。
 */

const ALLOWED_HOSTS = {
  zhipu: 'open.bigmodel.cn',
  siliconflow: 'api.siliconflow.cn',
  deepseek: 'api.deepseek.com',
  openai: 'api.openai.com',
  moonshot: 'api.moonshot.cn',
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
}

const HOP_BY_HOP = [
  'connection',
  'keep-alive',
  'transfer-encoding',
  'upgrade',
  'proxy-authorization',
  'proxy-authenticate',
  'te',
  'trailer',
  'content-encoding',
  'content-length',
]

const hits = new Map()

function limited(ip, perMinute) {
  const now = Math.floor(Date.now() / 60000)
  const key = ip + ':' + now
  const n = (hits.get(key) ?? 0) + 1
  hits.set(key, n)
  if (hits.size > 5000) hits.clear()
  return n > perMinute
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
  })
}

/** /zhipu/api/paas/v4/chat/completions → { host: 'open.bigmodel.cn', path: '/api/paas/v4/chat/completions' } */
function resolveUpstream(pathname) {
  const seg = pathname.split('/').filter(Boolean)
  const host = ALLOWED_HOSTS[seg[0]]
  if (!host) return null
  const rest = seg.slice(1).join('/')
  if (!rest) return null
  return { host, path: '/' + rest }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })

    const url = new URL(request.url)
    const serverKey = env.UPSTREAM_KEY || ''

    // 健康检查：用于确认「代理到底有没有拿到密钥」
    if (url.pathname === '/' || url.pathname === '/health') {
      return json({
        ok: true,
        mode: serverKey ? 'server-key' : 'byok',
        hasServerKey: Boolean(serverKey),
        upstreams: Object.keys(ALLOWED_HOSTS),
        hint: serverKey
          ? 'Worker 持有密钥：前端 API Key 留空即可，接口地址填 https://<worker>/siliconflow/v1'
          : '未配置 UPSTREAM_KEY：前端必须带 Authorization，或执行 wrangler secret put UPSTREAM_KEY',
      })
    }

    const target = resolveUpstream(url.pathname)
    if (!target) {
      return json({ error: 'upstream-not-allowed', path: url.pathname, upstreams: Object.keys(ALLOWED_HOSTS) }, 400)
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
    if (limited(ip, Number(env.RATE_LIMIT_PER_MIN || 30))) {
      return json({ error: 'rate-limited', hint: '每分钟请求数超限，稍后再试' }, 429)
    }

    // 浏览器把 `Authorization: Bearer `（空值）发过来时，Header 会规范化成 `Bearer`，
    // 只判断 === 'Bearer ' 会漏掉，于是把 `Bearer` 透传给上游 → 上游 401。
    const clientAuth = request.headers.get('Authorization') || ''
    const bearerValue = (clientAuth.match(/^Bearer\s*(.*)$/i)?.[1] ?? '').trim()
    const auth = serverKey ? 'Bearer ' + serverKey : bearerValue ? 'Bearer ' + bearerValue : ''
    if (!auth) {
      return json(
        {
          error: 'missing-key',
          hint: '服务端没有 UPSTREAM_KEY，浏览器也没有带 Key。二选一：wrangler secret put UPSTREAM_KEY，或在页面里填 API Key。',
        },
        401,
      )
    }

    const headers = new Headers({ 'Content-Type': 'application/json', Authorization: auth })
    headers.set('Accept', request.headers.get('Accept') || 'text/event-stream')

    const init = { method: request.method, headers }
    if (request.method === 'POST') {
      init.body = request.body
      // Node 的 fetch（用于本地自测）要求流式 body 声明 duplex；Cloudflare 运行时不需要也不该收到
      if (typeof process !== 'undefined' && process.versions?.node) init.duplex = 'half'
    }

    let res
    try {
      res = await fetch('https://' + target.host + target.path + url.search, init)
    } catch (e) {
      return json({ error: 'upstream-unreachable', detail: String(e).slice(0, 200) }, 502)
    }

    const out = new Headers(res.headers)
    for (const h of HOP_BY_HOP) out.delete(h)
    for (const [k, v] of Object.entries(CORS)) out.set(k, v)
    return new Response(res.body, { status: res.status, headers: out })
  },
}
