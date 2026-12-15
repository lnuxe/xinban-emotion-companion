# 模型代理逆向记录（Proxy Reverse）

> 目标：`https://xinban-emotion-companion.app.workbuddy.host/?sharecode=HLPLIAA5GF`
> 问题：它的「模型 Key 代理」到底怎么实现的？我们能不能把这个代理"拿过来"？
> 方法：黑盒探测（curl 记录状态码 / 响应头 / body 片段）→ 框架指纹 → 能力边界 → 结论。
> 配套：[KEY-FLOW-AUDIT.md](KEY-FLOW-AUDIT.md)（我们自己的密钥生命周期）、[REVERSE-ENGINEERING.md](REVERSE-ENGINEERING.md)（整体结构）。

## 1. 结论摘要

1. **代理确实存在**：`POST /api/chat` 只接受 `{message, session_id}`，真正的大模型请求由服务端发起——所以它必然在服务端持有或透传 Key。
2. **Key 不来自前端**：前端脚本里没有任何 Key 常量；设置弹层里的 `api_key` 字段是 **POST 到它自己的 `/api/config`**，写进服务端配置，`/api/status` 回显时永远打码。
3. **拿不到的不是 Key，是实现**：/docs 403、/openapi.json 404、无公开仓库、无 stack trace 回显，只有 5 个行为端点。逆向只能到「契约 + 行为」，到不了「源码级实现」。
4. **也不可能"取得"别人的 Key**：Key 是它服务端配置的一部分，接口从不返回明文；任何"拿到 Key"的路径都只存在于它自己的服务器磁盘上。
5. **正确的替代路径是自己实现一层代理**：本项目给出 Cloudflare Worker 版本，支持「BYOK 透传」与「服务端持 Key」两种模式（见 KEY-FLOW-AUDIT §6）。
6. **它的代理形态是同步 JSON，不是流式**：`/api/chat` 一次性返回 `{emotion, mode, reply, source}`，前端用 `setInterval` 逐字打印，属于"假流式"。

## 2. 探针表（行为级事实）

| 请求 | 状态码 | 关键响应 | 推断 |
| --- | --- | --- | --- |
| `GET /` | 200 | 3326 B HTML，无内联 Key | 纯静态壳 |
| `GET /static/script.js` | 200（需 sharecode） | 10.5 KB，`fetch('/api/chat')` 单点调用 | 无客户端 Key |
| `GET /api/status` | 200 | `{configured, mode, model, key_masked}` | 服务端持配置 |
| `POST /api/chat` | 200 | `{emotion, mode, reply, source}` | 服务端代理上游 |
| `POST /api/config` | 200 | 写配置回执 | **Key 落在它服务器** |
| `POST /api/test` | 200 | 上游连通性结果 | 服务端发起探测 |
| `GET /docs` | 403 | 网关默认页 | 文档被前置网关拦 |
| `GET /openapi.json` | 404 | Werkzeug 404 页 | **Flask，无 OpenAPI** |
| 缺 `sharecode` 的任意路径 | 200 | 「链接不完整」HTML | 网关用 200 掩盖未授权 |

> 状态码与指纹来自实际抓取；表中"推断"列是行为推断，不是源码证据。

## 3. 架构推断与证据链

```
浏览器 ──POST /api/chat──▶ Flask（Werkzeug 指纹）
                              │
                              ├─ 1. 主题语料检索（corpus_size = 12，命中则直接回）
                              ├─ 2. 情绪分类（本地规则）
                              └─ 3. 调大模型（配置里的 base_url + key + model）
```

证据：

- `/openapi.json` 的 404 页是 **Werkzeug 默认页** → Flask 系；
- `/api/chat` 的响应体是**一次性 JSON**，无 `text/event-stream`，无 `chunked` 特征 → 同步调用上游；
- 存在 `/api/config` + `/api/status`（打码回显）+ `/api/test` 三件套 → **配置持久化在服务端**，而不是每次请求带 Key；
- 缺 sharecode 时返回 200 + 提示页 → 授权判断在**应用层**而不是网关，属于反常规设计（容易被误判成"页面正常"）。

## 4. 为什么"实现级"拿不到

| 目标 | 可达性 | 说明 |
| --- | --- | --- |
| 接口契约 | ✅ 已拿到 | 5 个端点、字段名、错误文案 |
| 代理行为 | ✅ 已拿到 | 语料命中优先、无流式、打码回显 |
| 转发实现（框架/中间件/重试） | △ 只能推断 | 无源码、无 traceback、无版本号 |
| 服务端 Key 明文 | ❌ 结构上不可达 | 仅存在于它服务器配置；接口永不返回 |
| 复用它的代理 | ❌ | 代理跑在它域名下，且要 sharecode |

结论一句话：**这是一次"服务端能力"而非"客户端逻辑"，能逆向出契约与行为，逆向不出代码；而 Key 属于服务端秘密，本来就不该、也不能被外部取得。**

## 5. 等价自建（本项目采用）

三种模式与本项目的落地方式：

1. **纯 BYOK 直连**：默认方案，浏览器直接请求厂商，零后端；
2. **Worker 透传 BYOK**：`proxy/cloudflare-worker` 只做 CORS 中转，Key 由浏览器带；
3. **Worker 持 Key**：`wrangler secret put UPSTREAM_KEY`，前端 Key 留空，访客不接触密钥（公开站点必须配合限流）。

细节、坑位（空 `Bearer`、未重新 deploy、secret 变量名）与 8 条自测见 [KEY-FLOW-AUDIT.md](KEY-FLOW-AUDIT.md)。

## 6. 复现

```bash
SC='sharecode=HLPLIAA5GF'
BASE='https://xinban-emotion-companion.app.workbuddy.host'

curl -s -o /dev/null -w '%{http_code}\n' "$BASE/api/status?$SC"      # 200
curl -s -o /dev/null -w '%{http_code}\n' "$BASE/api/status"          # 200（但内容是"链接不完整"）
curl -s "$BASE/openapi.json?$SC" | head -5                            # Werkzeug 404
curl -s -X POST "$BASE/api/chat?$SC" -H 'Content-Type: application/json' \
  -d '{"message":"最近睡不好","session_id":"probe-1"}' | head -c 200  # 一次性 JSON
```

> 探测仅针对公开可访问的行为面，不尝试任何绕过或攻击；原站与本项目无隶属关系。
