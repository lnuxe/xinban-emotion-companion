# proxy/local · 本机 CORS 中转

存在的唯一理由：智谱等平台的 `/chat/completions` 不返回 CORS 头，浏览器直连会在预检阶段被拦，
页面表现为「连不上接口地址」，很容易被误判成密钥无效。

```bash
pnpm proxy                                # 代理透传 BYOK：页面里填 Key
UPSTREAM_KEY=<你的key> pnpm proxy          # 服务端持钥：页面里 Key 留空
PORT=8791 pnpm proxy                      # 换端口（8787 被占用时）
UPSTREAM=https://api.siliconflow.cn/v1 pnpm proxy   # 换上游
```

页面「接口地址」填 `http://localhost:<PORT>/v1`。

## 边界

| 项 | 取值 |
| --- | --- |
| 监听 | 默认 `127.0.0.1`，**不要**改成 `0.0.0.0` 放到公网 |
| 上游白名单 | 智谱 / 硅基流动 / DeepSeek / OpenAI / Moonshot，见 `ALLOWED_HOSTS` |
| 限流 | 每 IP 每分钟 60 次（`RATE_LIMIT_PER_MIN`） |
| 落盘 | 不落盘、不记录 Authorization |
| 允许的方法 | `POST` / `GET` / `OPTIONS` |

## 自检

```bash
curl -s http://127.0.0.1:8787/health         # mode=server-key 或 byok
curl -s -X OPTIONS -D - -o /dev/null \
  http://127.0.0.1:8787/v1/chat/completions \
  -H 'Origin: http://localhost:5178' \
  -H 'Access-Control-Request-Method: POST' | grep -i access-control
```

线上站点请用 [../cloudflare-worker](../cloudflare-worker)，它才有真正的部署形态。
