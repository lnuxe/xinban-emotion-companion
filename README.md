# 心伴 · 情绪陪伴 Agent

> 一个把「不评判，只倾听」做进产品的开源情绪陪伴对话界面。
> 逆向自 [xinban-emotion-companion](https://xinban-emotion-companion.app.workbuddy.host/?sharecode=HLPLIAA5GF)，重写为 **React 19 + TypeScript + Tailwind v4 + Radix/shadcn 风格组件**的纯静态应用，可直接托管在 GitHub Pages。

[![Deploy](https://github.com/lnuxe/xinban-emotion-companion/actions/workflows/deploy.yml/badge.svg)](https://github.com/lnuxe/xinban-emotion-companion/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-6d5bd0.svg)](LICENSE)
[![Stack](https://img.shields.io/badge/React%2019%20%C2%B7%20TS%20%C2%B7%20Tailwind%20v4-f2a184.svg)](#技术栈与组件库选型)

在线体验：**https://lnuxe.github.io/xinban-emotion-companion/**

无需密钥也能用（内置本地演示引擎）；填入任意 OpenAI 兼容平台的 Key 即变成真实的流式对话。

---

## 目录

- [为什么重写](#为什么重写)
- [功能](#功能)
- [界面](#界面)
- [技术栈与组件库选型](#技术栈与组件库选型)
- [本地开发](#本地开发)
- [部署到 GitHub Pages](#部署到-github-pages)
- [接入模型（BYOK）与 CORS](#接入模型byok与-cors)
- [安全设计](#安全设计)
- [仓库约定](#仓库约定)
- [参考文献](#参考文献)
- [License](#license)

---

## 为什么重写

原站是一个 Flask + 原生 JS 的单页应用：服务端做「主题语料检索（corpus_size = 12）+ 情绪分类 + 调大模型」，前端只有一个设置弹层和打字机效果。
逆向记录（接口契约、语料结构、行为探测、发现的缺陷）见 **[docs/REVERSE-ENGINEERING.md](docs/REVERSE-ENGINEERING.md)**。

最关键的三个问题，也是这次重写的出发点：

| 原实现 | 问题 | 本项目 |
| --- | --- | --- |
| 危机文本「我想结束自己的生命」被标为情绪 **平静**，mode 仍是 ai | 危机识别形同虚设，全靠模型自觉 | **分层确定性识别**：被动念头 / 明确意图 / 计划与手段 / 近期行动四级，elevated 以上强制走安全分支，不交给模型改写 |
| 密钥先存 localStorage，再 POST 给服务端 /api/config 落盘 | 密钥进了别人服务器；/api/status 还会回显打码后的 key | 纯前端 BYOK，密钥只在本机；可选 sessionStorage（关标签页即失效） |
| 单文件 200 行 CSS + DOM 拼接，移动端只是缩小 | 无法维护、无暗色、无无障碍 | 组件化 + 设计令牌 + 暗色 + prefers-reduced-motion + 键盘可达 |

## 功能

**对话**
- 流式输出（SSE 逐 token）、停止生成、重新生成、复制、Markdown 渲染
- 会话列表：新建 / 重命名 / 删除 / 搜索，IndexedDB 持久化（Dexie）
- 移动端抽屉式侧栏；快捷键 ⌘K 新对话、⌘, 打开设置、/ 聚焦输入框

**情绪**
- 本地情绪标注（9 类：焦虑 / 低落 / 愤怒 / 孤独 / 疲惫 / 迷茫 / 委屈 / 平静 / 愉悦），零成本、可离线、可单测
- 情绪负荷曲线（近 7 天）、当轮情绪分布
- 对话导出为 Markdown，方便自己复盘或带去咨询

**安全**
- 分级危机识别 + 固定安全回复（不经过模型）
- 危机资源面板：全国 12356、希望 24、北京心理危机干预中心等 10 条热线，一键拨号
- 4-7-8 呼吸动画、5-4-3-2-1 着陆练习
- 全站免责声明：不是心理咨询、不做诊断

**工程**
- 零后端，静态托管；模型调用直连 OpenAI 兼容接口
- 供应商预设（硅基流动 / 智谱 / DeepSeek / OpenAI / Kimi / 自定义），一键测试连接
- 模型失败自动降级到本地演示引擎，陪伴不中断
- 明暗主题、响应式、可用性优先（焦点环、aria、减少动效）

## 界面

| 浅色对话 | 深色对话 |
| --- | --- |
| ![浅色](docs/assets/chat-light.png) | ![深色](docs/assets/chat-dark.png) |

| 危机分支 | 模型设置 |
| --- | --- |
| ![危机](docs/assets/crisis-branch.png) | ![设置](docs/assets/settings.png) |

| 移动端 | 呼吸练习 |
| --- | --- |
| ![移动端](docs/assets/mobile.png) | ![呼吸](docs/assets/breathing.png) |

## 技术栈与组件库选型

调研过 GitHub 上现成的对话 UI 组件库，结论与取舍如下（都实际打开仓库确认过，不是凭印象）：

| 库 | 是什么 | 取舍 |
| --- | --- | --- |
| [assistant-ui](https://github.com/assistant-ui/assistant-ui) | 最完整的 React AI 对话 UI（线程、附件、语音、runtime 抽象），与 shadcn 深度集成 | 概念最全，但自带 runtime 与后端适配层；本项目是「单会话 + 自定义安全分支」，引入后大量逻辑要绕开它的抽象。**借鉴**：滚动锚定、composer 的 auto-resize 与 stop 状态机 |
| [prompt-kit](https://github.com/ibelick/prompt-kit) | shadcn 风格的 prompt 输入、消息、markdown、思考态组件 | 颗粒度合适但偏展示型。**借鉴**：输入区容器 + 工具行 + 圆角发送键布局，自己实现以便塞进呼吸练习入口 |
| [shadcn-chat](https://github.com/jakobhoeg/shadcn-chat) | 早期 shadcn 聊天组件集合 | 停止维护、仍是老版 shadcn 风格，**仅作对照**，未使用 |
| [shadcn/ui](https://github.com/shadcn-ui/ui) + [Radix Primitives](https://github.com/radix-ui/primitives) | 无样式可访问性原语 + 复制粘贴式组件 | **采用**：Dialog / Select / Switch / Tooltip 用 Radix，样式按 shadcn 的 cva + cn 模式自建（见 src/components/ui），不引入整套组件库体积 |
| [Vercel AI SDK](https://github.com/vercel/ai) | 流式编排、tool calling、多 provider | 本项目只需解析一个 /chat/completions 的 SSE，自己写了约 60 行（src/lib/llm.ts），不引 runtime |
| [react-markdown](https://github.com/remarkjs/react-markdown) + remark-gfm | Markdown 渲染 | **采用** |
| [motion](https://github.com/motiondivision/motion)（Framer Motion） | 动画 | **采用**：消息入场、侧栏布局动画、呼吸圆环 |
| [lucide](https://lucide.dev) | 图标 | **采用** |
| [Dexie](https://dexie.org) | IndexedDB 封装 | **采用**：会话与消息的本地持久化 |

最终栈：**React 19 · TypeScript 7 · Vite 8 · Tailwind CSS v4 · Radix Primitives · motion · react-markdown · Dexie · zustand**。

## 本地开发

```bash
pnpm install
pnpm dev        # http://localhost:5178
pnpm build      # 类型检查 + 产物输出到 dist/
pnpm preview
```

> 本地 dev 已内置 Vite 代理（/llm/zhipu、/llm/siliconflow、/llm/deepseek）。
> 想在本地用不回 CORS 头的平台，把接口地址改成 /llm/zhipu/api/paas/v4 这类相对路径即可。

## 部署到 GitHub Pages

仓库已带 [.github/workflows/deploy.yml](.github/workflows/deploy.yml)：推到 main 自动构建并发布。

```bash
git remote add origin git@github.com:lnuxe/xinban-emotion-companion.git
git push -u origin main
# 首次需要在 Settings → Pages → Source 选择 "GitHub Actions"
```

vite.config.ts 里 base 设为 './'，因此项目站点（/repo-name/）与自定义域名都能直接用。

## 接入模型（BYOK）与 CORS

浏览器直连要求平台返回 CORS 头。实测 OPTIONS 预检结果：

| 平台 | 浏览器直连 | 备注 |
| --- | --- | --- |
| 硅基流动 | ✅ Access-Control-Allow-Origin: * | 默认预设，注册送 2000 万 token |
| DeepSeek | ✅ 回显 Origin | 需余额 |
| OpenAI | ✅ 回显 Origin | — |
| 智谱 GLM | ❌ 无 CORS 头 | glm-4.5-flash 免费，但需要一层代理 |

智谱等平台请部署 [proxy/cloudflare-worker](proxy/cloudflare-worker) 的 Worker，把 Worker 地址填进「接口地址」：

```bash
cd proxy/cloudflare-worker
npx wrangler deploy
```

## 安全设计

1. **危机识别不依赖模型**：src/lib/safety.ts 内置分级规则，elevated / critical 命中后直接返回写死的安全回复并附热线，避免模型把风险「温柔地」稀释掉。
2. **不做诊断**：系统提示词明确禁止诊断、禁止评论药物、不劝人做重大决定。
3. **不承诺绝对保密**，也不恐吓：涉及危险时优先确认当下安全。
4. **数据不出本机**：默认配置除模型请求外不发任何请求；导出的 Markdown 由用户自行保存。
5. **免责声明常驻**：输入框下方与资源面板顶部都有。

> 心伴是情绪陪伴工具，不是医疗器械，不能替代专业帮助。若你或你身边的人处于危险中，请立即拨打 **110 / 120**，或心理援助热线 **12356**。

## 仓库约定

- 协作与代码规范：[AGENTS.md](AGENTS.md)（目录约定、组件规范、安全红线、提交规范、验收门槛）
- 「心伴」回复格式（给 Agent / 模型用的可执行规范）：[.cursor/skills/xinban-companion-reply/SKILL.md](.cursor/skills/xinban-companion-reply/SKILL.md)
- 逆向分析记录：[docs/REVERSE-ENGINEERING.md](docs/REVERSE-ENGINEERING.md)
- 参考文献（含链接与读法）：[docs/REFERENCES.md](docs/REFERENCES.md)

## 参考文献

完整清单见 [docs/REFERENCES.md](docs/REFERENCES.md)，核心几篇：

- Liu et al. *Towards Emotional Support Dialog Systems* (ACL-IJCNLP 2021, ESConv) — https://aclanthology.org/2021.acl-long.269/
- Zheng et al. *SMILE: Single-turn to Multi-turn Inclusive Language Expansion for Emotional Support Conversation* — https://arxiv.org/abs/2305.00450
- Li et al. *Systematic review and meta-analysis of AI-based conversational agents for promoting mental health and well-being* (npj Digital Medicine, 2023) — https://www.nature.com/articles/s41746-023-00979-5
- Stanley & Brown *Safety Planning Intervention* (2012) — https://pubmed.ncbi.nlm.nih.gov/22466506/
- WHO *Preventing suicide: a resource for media professionals* (2023) — https://www.who.int/publications/i/item/9789240076846
- NICE *NG225 Self-harm: assessment, management and preventing recurrence* — https://www.nice.org.uk/guidance/ng225
- 国家卫生健康委《关于应用「12356」全国统一心理援助热线电话号码的通知》 — https://www.gov.cn/zhengce/zhengceku/202412/content_6994470.htm
- W3C *Web Content Accessibility Guidelines (WCAG) 2.2* — https://www.w3.org/TR/WCAG22/

## License

MIT。原始站点仅用于学习与研究；本仓库为独立实现，未搬运其服务端代码与语料文本。
