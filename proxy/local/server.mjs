#!/usr/bin/env node
/**
 * 本地 / 自托管代理：唯一的目的是绕开浏览器的 CORS 限制。
 *
 * 为什么需要它：智谱 open.bigmodel.cn、以及多数国内厂商的 /chat/completions
 * 都不返回 Access-Control-Allow-Origin，浏览器直连会被拦在预检阶段——
 * 表现出来是 "TypeError: Failed to fetch"，很容易被误判成 key 无效。
 *
 * 用法：
 *   node proxy/local/server.mjs                          # 前端在页面里填 key
 *   UPSTREAM_KEY=你的key node proxy/local/server.mjs     # key 留在服务端，页面留空
 *
 * 页面里「接口地址」填：http://localhost:8787/v1
 *
 * 安全：默认只监听 127.0.0.1；允许的上游只有白名单里的域名；
 * 不落盘、不记录 Authorization；限流按 IP/分钟。
 */
import http from 'node:http'
import { URL } from 'node:url'

const PORT = Number(process.env.PORT || 8787)
const HOST = process.env.HOST || '127.0.0.1'
const UPSTREAM = (process.env.UPSTREAM || 'https://open.bigmodel.cn/api/paas/v4').replace(/\/+$/, '')
const UPSTREAM_KEY = process.env.UPSTREAM_KEY || ''
const ALLOW_ORIGIN = process.env.ALLOW_ORIGIN || '*'
const RATE_LIMIT_PER_MIN = Number(process.env.RATE_LIMIT_PER_MIN || 60)

const ALLOWED_HOSTS = [
  'open.bigmodel.cn',
  'api.siliconflow.cn',
  'api.deepseek.com',
  'api.openai.com',
  'api.moonshot.cn',
]

const hits = new Map()

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': ALLOW_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, content-type, accept',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

function json(res, status, body) {
  const payload = JSON.stringify(body)
  res.writeHead(status, { ...corsHeaders(), 'Content-Type': 'application/json; charset=utf-8' })
  res.end(payload)
}

function rateLimited(ip) {
  const now = Date.now()
  const bucket = hits.get(ip) ?? []
  const recent = bucket.filter((t) => now - t < 60_000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > RATE_LIMIT_PER_MIN
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders())
    return res.end()
  }

  if (url.pathname === '/health' || url.pathname === '/') {
    const target = new URL(UPSTREAM)
    return json(res, 200, {
      ok: true,
      mode: UPSTREAM_KEY ? 'server-key' : 'byok',
      upstream: target.origin + target.pathname,
      allowOrigin: ALLOW_ORIGIN,
    })
  }

  if (!url.pathname.endsWith('/chat/completions')) {
    return json(res, 404, { error: { message: '只代理 /chat/completions' } })
  }

  if (req.method !== 'POST') return json(res, 405, { error: { message: '只接受 POST' } })

  const ip = req.socket.remoteAddress || 'unknown'
  if (rateLimited(ip)) return json(res, 429, { error: { message: '请求过于频繁（本地限流 ' + RATE_LIMIT_PER_MIN + '/分钟）' } })

  const target = new URL(UPSTREAM + '/chat/completions')
  if (!ALLOWED_HOSTS.includes(target.host)) {
    return json(res, 400, { error: { message: '上游不在白名单：' + target.host } })
  }

  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const body = Buffer.concat(chunks)

  // 只取 bearer 的值再判空：浏览器会把 "Bearer " 规范化成 "Bearer"
  const clientAuth = req.headers.authorization || ''
  const clientKey = (clientAuth.match(/^Bearer\s*(.*)$/i)?.[1] ?? '').trim()
  const key = UPSTREAM_KEY || clientKey
  if (!key) return json(res, 401, { error: { message: '没有可用的密钥：服务端未设 UPSTREAM_KEY，请求也没带 Authorization' } })

  let upstream
  try {
    upstream = await fetch(target, {
      method: 'POST',
      headers: {
        'Content-Type': req.headers['content-type'] || 'application/json',
        Accept: req.headers.accept || 'text/event-stream',
        Authorization: 'Bearer ' + key,
      },
      body,
      ...(process.versions?.node ? { duplex: 'half' } : {}),
    })
  } catch (e) {
    return json(res, 502, { error: { message: '连不上上游：' + (e instanceof Error ? e.message : String(e)) } })
  }

  const headers = { ...corsHeaders(), 'Content-Type': upstream.headers.get('content-type') || 'application/json' }
  res.writeHead(upstream.status, headers)
  if (!upstream.body) return res.end()
  for await (const chunk of upstream.body) res.write(chunk)
  res.end()
})

server.listen(PORT, HOST, () => {
  console.log('[cors-proxy] http://' + HOST + ':' + PORT + '/v1  mode=' + (UPSTREAM_KEY ? 'server-key' : 'byok'))
  console.log('[cors-proxy] 前端接口地址填 http://localhost:' + PORT + '/v1' + (UPSTREAM_KEY ? '，API Key 留空' : '，API Key 填自己的'))
})
