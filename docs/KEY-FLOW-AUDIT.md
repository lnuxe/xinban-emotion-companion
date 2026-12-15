# 模型密钥生命周期审计（Key Flow Audit）

> 目的：把「为什么代理拿不到 Key」从一句抱怨变成可复现的清单。
> 对象：`xinban-2` 静态站点 + `proxy/cloudflare-worker` 可选代理。
> 方法：读代码定位每一处写入/读取/发送，再用 `pnpm test:worker`（8 条断言）与本地 e2e 固化。
> 结论只描述本仓库的行为；服务端持钥形态的观察见 [PROXY-NOTES.md](PROXY-NOTES.md)。

## 1. 密钥在哪里（事实表）

| 环节 | 位置 | 行为 |
| --- | --- | --- |
| 用户输入 | `src/components/chat/SettingsDialog.tsx:98` | 受控 `<Input type="password">`，输入即 `trim()` |
| 设置持久化 | `src/lib/store.ts:39` `persistSettings` | **apiKey 不写进 settings JSON**，单独存 `xinban.secret.v2` |
| 存储介质 | `store.ts:42-53` | `sessionOnlyKey=true` → sessionStorage；否则 localStorage；空值则两处都删 |
| 读取 | `store.ts:27` `loadSettings` | `sessionStorage || localStorage`，与 settings 合并 |
| 发送 | `src/lib/llm.ts` `authHeaders()` | 有 Key 才发 `Authorization: Bearer <key>`；空 Key **不发该头** |
| 出口地址 | `llm.ts` `endpointOf()` | `baseUrl` 去尾斜杠 + `/chat/completions` |
| 判断是否走模型 | `store.ts:267` | `useDemo = !settings.baseUrl`（不再看 Key） |
| 代理侧 | `proxy/cloudflare-worker/worker.js` | `UPSTREAM_KEY` 存在则用它，否则用客户端 Bearer；只转发白名单上游 |

一句话：**Key 只有两个可能落点——浏览器存储，或你自己部署的 Worker 的环境变量。本项目没有任何一处把 Key 发往自家服务器。**

## 2. 「拿不到 Key」的八种成因，逐条判定

| # | 假设 | 判定 | 证据 / 复现 |
| --- | --- | --- | --- |
| 1 | 空的 `Authorization: Bearer ` 被当成有效 Key | **真·主因** | Header 规范化会把 `Bearer ` 变成 `Bearer`；旧 Worker 只判断 `=== 'Bearer '`，于是把 `Bearer` 透传给上游 → 401。断言：`pnpm test:worker` 第 5 条 |
| 2 | Key 为空就直接进演示引擎，请求根本没发出 | **真（已修）** | 旧 `store.ts` 为 `!apiKey \|\| !baseUrl`；代理持 Key 模式下永远走演示 |
| 3 | 徽标只认 apiKey，成功也显示「本地演示模式」 | **真（已修）** | `App.tsx:76`、`Welcome.tsx:16` 的 `configured` |
| 4 | 前端无条件带认证头 | **真（已修）** | 旧 `llm.ts` 两处硬编码 `'Bearer ' + apiKey` |
| 5 | `sessionOnlyKey` 下新标签页丢 Key | **真·设计如此** | `store.ts:43`：只写 sessionStorage。属预期行为，不是 bug；UI 需说明 |
| 6 | 切换供应商预设把 Key 清空 | **假** | `applyProvider()`（`SettingsDialog.tsx:33`）只改 `providerId/baseUrl/model`，不动 apiKey |
| 7 | GitHub Pages 上 `/llm/*` 代理不存在 | **真** | `vite.config.ts:16` 的 proxy 只在 `pnpm dev` 生效；线上必须填完整 Worker 地址 |
| 8 | 隐私模式 / 存储被清后 Key 消失 | **真·环境限制** | 无痕窗口关闭即清 sessionStorage；localStorage 被浏览器策略清理同样失效。项目不做任何云端备份（红线 4） |

## 3. P0 修复（已进 `main`）

| 修复 | 文件 | 验收 |
| --- | --- | --- |
| Key 为空时**不发** Authorization | `src/lib/llm.ts` `authHeaders()` | `worker.selftest.mjs`「空的 Bearer 不会被当成客户端密钥」 |
| Key 为空不再强制降级演示 | `src/lib/store.ts:267` | 本地 e2e：Key 留空 + 代理持 Key，回复流式到达 |
| 徽标三态（直连 / 代理 / 演示） | `src/App.tsx`、`chat/Welcome.tsx` | 同上，徽标显示「已接入 mock」 |
| Worker 解析 bearer 值再判空 | `proxy/cloudflare-worker/worker.js` | `pnpm test:worker` 8/8 |
| Worker 新增 `/health` 自检（`mode=server-key/byok`） | 同上 | `curl <worker>/health` |
| 白名单 + 逐 IP 限流 + 只转发必要头 | 同上 | 「非白名单路径 → 400」「CORS 预检」两条断言 |

```bash
pnpm test:worker   # 8 条断言，覆盖上面四类错配
curl -s https://<worker>/health | jq   # mode 字段直接告诉你代理有没有拿到密钥
```

## 4. P1 建议（未做，按优先级）

1. ~~**设置页增加「当前生效的 Key 来源」一行**（本机 / 代理 / 无），比徽标更直观~~ ✅ 已完成：`src/lib/key-source.ts` `resolveKeySource()` + `src/components/chat/KeySourceRow.tsx`，三态文案与 §「密钥放在哪」表一一对应，本机持钥时显示掩码；
2. **`sessionOnlyKey` 打开时给出即时提示**：新标签页需要重新粘贴，避免误判成"丢 Key" —— 「Key 来源」一行已给出「仅本标签页有效，关掉即失效」，新标签页需重新粘贴这件事仍待补；
3. **测试连接按钮在代理模式下提示**「由代理决定模型权限」，否则 404/401 会被误读成 Key 无效；
4. **`loadSettings` 清理陈旧副本**：session 与 local 同时存在时删掉另一份，避免切换开关后旧 Key 复活；
5. **Worker 增加可选的 `ALLOWED_ORIGIN`**（当前 `Access-Control-Allow-Origin: *`，任何人可借用你的额度）。

## 5. P2 建议（工程卫生）

- `localStorage` 里的 Key 是明文（浏览器内无法真正加密，只能缩短存储窗口）：`sessionOnlyKey` 默认值可考虑在公开部署版改为 `true`；
- 线上加一个 `Content-Security-Policy`（`connect-src` 限定到用户填写的域名很难做，至少限定 `script-src 'self'`）；
- 若未来引入自建 One-API：Key 应在 One-API 侧做 per-user 令牌，而不是在前端分发主 Key。

## 6. 四种方案对比

| 方案 | Key 落点 | CORS | 成本 | 被滥用风险 | 适合本项目 |
| --- | --- | --- | --- | --- | --- |
| 纯 BYOK 直连 | 浏览器 | 依赖厂商 | 用户自付 | 无（每人自己的 Key） | ✅ 默认，个人设备 |
| Worker 透传 BYOK | 浏览器（Worker 只中转） | Worker 统一处理 | 用户自付 | 低（Worker 需限流） | ✅ 团队/班级共用入口 |
| Worker 持 Key | Worker `UPSTREAM_KEY` | Worker 处理 | 站点方承担 | **高**，必须限流 + 可选 Access | ✅ 公开给访客用 |
| 自建 One-API | 服务端 + per-user token | 需自行配置 | 需运维 | 中 | ⚠️ 本项目定位零后端，不引入 |

## 7. 复现（脚本不进仓库）

本地把 Worker 跑在 `5190`（`UPSTREAM_KEY=sk-ok`，上游指向 mock LLM），页面里 Key 留空：

```text
reply-present true | demo-banner-still-shown false | errors []
```

对应脚本在草稿区（`_reverse/worker-dev.mjs`、`_reverse/e2e-proxy.mjs`），只用于验证，不提交。
