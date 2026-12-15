# 心伴模型代理（Cloudflare Worker）

给不回 CORS 头的平台（智谱 GLM 等）加一层中转。**心伴本身不需要后端**，这里只是可选件。

## 部署

```bash
cd proxy/cloudflare-worker
npx wrangler login
npx wrangler deploy
# 可选：让密钥只存在 Worker 侧
npx wrangler secret put UPSTREAM_KEY
```

## 在界面里填写

| 想用的平台 | 填进「接口地址」 |
| --- | --- |
| 智谱 GLM | `https://<你的-worker>.workers.dev/zhipu/api/paas/v4` |
| 硅基流动 | `https://<你的-worker>.workers.dev/siliconflow/v1` |
| DeepSeek | `https://<你的-worker>.workers.dev/deepseek` |
| OpenAI | `https://<你的-worker>.workers.dev/openai/v1` |
| Kimi | `https://<你的-worker>.workers.dev/moonshot/v1` |

模型名保持原样（例如 `glm-4.5-flash`）。

## 安全须知

- 白名单只允许上面 5 个上游，避免被当成开放代理；
- 不记录请求体、不落盘日志；
- 若配置了 `UPSTREAM_KEY`，浏览器端可以不填密钥（但请求仍需带任意 Authorization 头，或改代码）；
- 公开分享 Worker 地址等于公开你的额度，建议配合 Cloudflare Access 或限流规则。
