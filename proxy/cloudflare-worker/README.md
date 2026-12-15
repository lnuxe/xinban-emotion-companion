# 心伴模型代理（Cloudflare Worker）

给不回 CORS 头的平台（智谱 GLM 等）加一层中转，同时支持「密钥只在服务端」。
**心伴本身不需要后端**，这里只是可选件——不部署也能用（硅基流动 / DeepSeek / OpenAI 浏览器可直连）。

## 部署

```bash
cd proxy/cloudflare-worker
npx wrangler login
npx wrangler deploy
# 二选一：让密钥只存在 Worker 侧（推荐公开部署时用）
npx wrangler secret put UPSTREAM_KEY
# 可选：每分钟每 IP 的请求上限，默认 30
npx wrangler secret put RATE_LIMIT_PER_MIN
```

## 先自检：代理到底有没有拿到密钥

```bash
curl -s https://<你的-worker>.workers.dev/health | jq
```

返回里看两个字段：

| 字段 | 含义 |
| --- | --- |
| `mode` | `server-key` = Worker 持有密钥（前端可留空）；`byok` = 前端必须带 Key |
| `hasServerKey` | 是否真的读到了 `UPSTREAM_KEY` |

`mode: byok` 而你以为配了密钥，就是本文档要解决的那类问题：`wrangler secret put` 之后**必须重新 deploy**，或者在 Cloudflare 控制台的 Settings → Variables 里确认变量名拼写（大小写敏感）。

## 在界面里填写

| 想用的平台 | 填进「接口地址」 | API Key |
| --- | --- | --- |
| 智谱 GLM | `https://<worker>/zhipu/api/paas/v4` | 留空（若已配 UPSTREAM_KEY） |
| 硅基流动 | `https://<worker>/siliconflow/v1` | 留空（若已配 UPSTREAM_KEY） |
| DeepSeek | `https://<worker>/deepseek` | 留空（若已配 UPSTREAM_KEY） |
| OpenAI | `https://<worker>/openai/v1` | 留空（若已配 UPSTREAM_KEY） |
| Kimi | `https://<worker>/moonshot/v1` | 留空（若已配 UPSTREAM_KEY） |

模型名保持原样（例如 `glm-4.5-flash`）。心伴会识别 `workers.dev` 地址并在「模型设置」里提示「接口地址是代理时 Key 可留空」。

## 安全模型

- **只转发到 5 个白名单上游**，路径必须是 `/<prefix>/...`，不能自定义任意域名（否则就是一个开放代理）；
- **不落盘、不打印请求体**，Authorization 只在内存里转一次，不写日志；
- 只转发 `Content-Type` 与 `Accept`，其余客户端头（Cookie、X-Forwarded-*）一律丢弃；
- 按 `CF-Connecting-IP` 做每分钟限流，超限返回 429；
- 公开分享 Worker 地址等于公开你的额度，建议再加 Cloudflare Access 或 WAF 规则。

## 密钥放在哪（三选一）

| 方案 | Key 落点 | 适合 |
| --- | --- | --- |
| 浏览器直连厂商 | localStorage / sessionStorage | 个人设备、自己用自己的 Key |
| Worker 透传 BYOK | 浏览器，Worker 只做 CORS 中转 | 团队内共享同一地址，但每人自带 Key |
| Worker 持 Key | `UPSTREAM_KEY` 环境变量 | 公开站点给访客用，前端永不接触密钥 |

第三种是唯一能「让页面自己就能跑、又不暴露密钥」的方案，代价是额度由站点方承担，必须配合限流。
