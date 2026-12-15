/**
 * Worker 自测：不依赖 wrangler，直接调用 default.fetch 并 stub 全局 fetch。
 * 运行：pnpm test:worker（等价 node --test proxy/cloudflare-worker/worker.selftest.mjs）
 * 用 .selftest.mjs 而不是 .test.mjs：vitest 会把 *.test.* 收进单测，而这里用的是 node:test。
 * 目的：把「代理为什么拿不到密钥」变成可复现的四个断言。
 */
import assert from 'node:assert/strict'
import test from 'node:test'
import worker from './worker.js'

/** 记录 Worker 实际发给上游的请求 */
function stubFetch() {
  const seen = []
  globalThis.fetch = async (url, init) => {
    seen.push({ url: String(url), auth: init.headers.get('Authorization'), method: init.method })
    return new Response('data: [DONE]\n\n', {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream' },
    })
  }
  return seen
}

const req = (path, init = {}) => new Request('https://proxy.example.workers.dev' + path, init)

test('health：没配 UPSTREAM_KEY 时 mode=byok', async () => {
  const res = await worker.fetch(req('/health'), {})
  const body = await res.json()
  assert.equal(body.ok, true)
  assert.equal(body.mode, 'byok')
  assert.equal(body.hasServerKey, false)
})

test('health：配了 UPSTREAM_KEY 时 mode=server-key', async () => {
  const res = await worker.fetch(req('/'), { UPSTREAM_KEY: 'sk-server' })
  const body = await res.json()
  assert.equal(body.mode, 'server-key')
  assert.equal(body.hasServerKey, true)
})

test('两边都没有密钥 → 401，并给出可执行的提示', async () => {
  const res = await worker.fetch(
    req('/siliconflow/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    }),
    {},
  )
  assert.equal(res.status, 401)
  const body = await res.json()
  assert.equal(body.error, 'missing-key')
  assert.match(body.hint, /UPSTREAM_KEY/)
})

test('服务端持密钥：浏览器不带 Authorization 也能转发，且上游收到服务端密钥', async () => {
  const seen = stubFetch()
  const res = await worker.fetch(
    req('/siliconflow/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: '{"stream":true}',
    }),
    { UPSTREAM_KEY: 'sk-server' },
  )
  assert.equal(res.status, 200)
  assert.equal(seen[0].url, 'https://api.siliconflow.cn/v1/chat/completions')
  assert.equal(seen[0].auth, 'Bearer sk-server')
})

test('空的 Bearer 不会被当成客户端密钥（这是 401 的经典成因）', async () => {
  const res = await worker.fetch(
    req('/siliconflow/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' },
      body: '{}',
    }),
    {},
  )
  assert.equal(res.status, 401)
})

test('非白名单路径 → 400，不做开放代理', async () => {
  const res = await worker.fetch(req('/evil.example.com/v1/chat/completions', { method: 'POST' }), {})
  assert.equal(res.status, 400)
  const body = await res.json()
  assert.equal(body.error, 'upstream-not-allowed')
})

test('BYOK 透传：客户端密钥原样转发', async () => {
  const seen = stubFetch()
  await worker.fetch(
    req('/deepseek/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer sk-user' },
      body: '{}',
    }),
    {},
  )
  assert.equal(seen[0].url, 'https://api.deepseek.com/chat/completions')
  assert.equal(seen[0].auth, 'Bearer sk-user')
})

test('CORS 预检返回 204 且带允许头', async () => {
  const res = await worker.fetch(req('/siliconflow/v1/chat/completions', { method: 'OPTIONS' }), {})
  assert.equal(res.status, 204)
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), '*')
  assert.match(res.headers.get('Access-Control-Allow-Headers'), /Authorization/)
})
