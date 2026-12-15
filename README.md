# 心伴 · 大学生心理疏导陪伴

> 面向中国大学生的**心理疏导**网页：困境地图 + 自评量表 + 自助练习 + 校园求助路径 + 陪伴式对话。
> 用 **React 19 + TypeScript + Tailwind v4 + Radix/shadcn 风格组件**实现，纯静态、零后端，可直接托管在 GitHub Pages。

[![Deploy](https://github.com/lnuxe/xinban-emotion-companion/actions/workflows/deploy.yml/badge.svg)](https://github.com/lnuxe/xinban-emotion-companion/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-6d5bd0.svg)](LICENSE)
[![Stack](https://img.shields.io/badge/React%2019%20%C2%B7%20TS%20%C2%B7%20Tailwind%20v4-f2a184.svg)](#技术栈与组件库选型)

在线体验：**https://lnuxe.github.io/xinban-emotion-companion-site/**

> 本仓库是**私有源码仓库**；对外站点由构建产物仓库 [xinban-emotion-companion-site](https://github.com/lnuxe/xinban-emotion-companion-site) 发布（GitHub 免费账户的 Pages 不能挂在私有仓库上）。因此上面的 Actions 徽章在私有仓库里只有自己可见。

无需密钥也能用（内置本地演示引擎）；填入任意 OpenAI 兼容平台的 Key 即变成真实的流式对话。

**校园版**：求助路径、热线、预约流程按**浙江农林大学**校情整理（心理健康教育中心 · 0571-63741140 · 智慧浙农林 APP 预约），同时保留全国 12356 与杭州市心理援助热线。信息以学校官网为准，来源与整理时间写在该页底部。

---

## 目录

- [设计取舍](#设计取舍)
- [大学生心理疏导怎么做的](#大学生心理疏导怎么做的)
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

## 设计取舍

心理陪伴类产品最常见的形态是「一个聊天框 + 一堆主题语料」。这个形态有三个绕不过去的坑，所以这一版一开始就把它们写进架构，而不是事后补：

| 常见做法 | 风险 | 本项目怎么做 |
| --- | --- | --- |
| 危机信号交给模型自己判断，甚至被识别成「平静」继续闲聊 | 危机识别形同虚设，全靠模型自觉 | **分层确定性识别**：被动念头 / 明确意图 / 计划与手段 / 近期行动四级，elevated 以上强制走安全分支，不交给模型改写 |
| 为了「方便」把密钥发到服务端保存，再由接口打码回显 | 密钥离开用户设备，额度与隐私都不受控 | 纯前端 BYOK，密钥只在本机；可选 sessionStorage（关标签页即失效）；需要服务端持钥时只用自己的代理 |
| 单文件 CSS + DOM 拼接，移动端只是等比缩小 | 无法维护、无暗色、无无障碍 | 组件化 + 设计令牌 + 暗色 + prefers-reduced-motion + 键盘可达 |

## 大学生心理疏导怎么做的

只给一个聊天框，学生往往不知道自己属于哪种困境，也不知道什么时候该找真人。
所以这一版把**心理疏导拆成五个可以独立走完的环节**，对话只是其中之一：

| 环节 | 做什么 | 依据 |
| --- | --- | --- |
| 🧩 困境地图 | **27 种**大学生高频困境，按学业 / 人际 / 自我 / 节律 / 未来五类组织；每种给「常见的样子」「今天就能做的三件事」「什么时候该找专业帮助」，并可一键带入对话 | 发展性心理教育；WHO 与教育部关于高校心理健康教育「预防为主」的定位 |
| 📋 自评量表 | PHQ-9 / GAD-7 / ISI 三个国际通用筛查量表，逐题作答、自动计分、分级解读；PHQ-9 第 9 题（自伤念头）单独弹热线 | Kroenke 2001、Spitzer 2006、Bastien 2001（见文献 27–29） |
| 🛠 练习工具 | 8 个有证据的自助练习：思维记录（ABC）、行为激活、CBT-I 睡眠计划、暴露阶梯、支持网络图、边界话术、5-4-3-2-1 着陆、安全计划 | CBT / CBT-I / 动机式访谈 / Stanley & Brown 安全计划 |
| 🛟 求助路径 | 校内四级路径（可信任的人 → 校心理中心 → 校医院/精神科 → 急诊）+「第一次咨询会经历什么」+ 10 条可拨号热线 | NICE NG222 分级建议；12356 全国统一心理援助热线 |
| 💬 陪伴对话 | 反映式倾听 → 一点心理教育或 CBT 视角 → 开放式提问；危机信号强制走确定性安全分支 | ESConv 支持策略、MI 的 OARS、NG225 |

三条贯穿全部环节的硬约束：**不诊断**（只做筛查与心理教育）、**不替代真人**（每条路径都指向可拨号的真人渠道）、**不假装保密**（量表结果只存本机，密钥不上传）。

## 功能

**心理疏导**
- 困境地图：27 项，可搜索式浏览、展开看表现 / 行动 / 求助阈值，一键「就这件事聊聊」
- 自评量表：PHQ-9（9 题）/ GAD-7（7 题）/ ISI（7 题），分数分级 + 建议 + 复测记录（本机）
- 练习工具：8 个工具的分步引导，可「和心伴练一遍」进入对话
- 求助路径：校内四级流程 + 首次咨询说明 + 热线直达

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
- 4-7-8 呼吸动画，可选阶段提示音（Web Audio 实时合成，默认很轻、可静音；系统要求减少动效时默认关）、5-4-3-2-1 着陆练习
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

| 困境地图（27 项） | 自评量表结果 |
| --- | --- |
| ![困境地图](docs/assets/concerns.png) | ![量表结果](docs/assets/assess.png) |

| 练习工具包 | 求助路径 |
| --- | --- |
| ![练习工具](docs/assets/tools.png) | ![求助路径](docs/assets/help.png) |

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

## 部署（私有源码 + 公开站点）

源码仓库设为私有后，GitHub 免费账户不再提供 Pages，所以站点从**构建产物仓库**发布：

| 仓库 | 可见性 | 作用 |
| --- | --- | --- |
| `lnuxe/xinban-emotion-companion` | 私有 | 源码、测试、文档 |
| `lnuxe/xinban-emotion-companion-site` | 公开 | 只放 `dist/`，Pages 从这里出 |

两种发布方式，二选一：

```bash
# 方式 A：本地发布（无需任何 secret）
scripts/publish-site.sh "chore: 发布静态站点"
```

方式 B：推到 main 后由 [.github/workflows/deploy.yml](.github/workflows/deploy.yml) 自动发布，需要在
Settings → Secrets 里配置 `SITE_PUSH_TOKEN`（对站点仓库有 contents:write 的 PAT）；没配置时该 job 自动跳过，
构建与测试照常跑。

vite.config.ts 里 base 设为 './'，因此项目站点（/repo-name/）与自定义域名都能直接用。

## 接入模型（BYOK）与 CORS

浏览器直连要求平台返回 CORS 头。实测 OPTIONS 预检结果：

| 平台 | 浏览器直连 | 备注 |
| --- | --- | --- |
| 硅基流动 | ✅ Access-Control-Allow-Origin: * | 默认预设，注册送 2000 万 token |
| DeepSeek | ✅ 回显 Origin | 需余额 |
| OpenAI | ✅ 回显 Origin | — |
| 智谱 GLM | ❌ 无 CORS 头 | glm-4.5-flash 免费，但需要一层代理 |

**这不是密钥问题**：预检阶段就被浏览器拦下，页面只会报「连不上接口地址」。两个办法，按使用场景选：

**A. 本机用（30 秒，零账号）** —— 仓库自带一个只做 CORS 中转的小服务：

```bash
pnpm proxy                                   # 页面里填 Key
# 或让 Key 只留在服务端（页面留空）：
UPSTREAM_KEY=<你的key> pnpm proxy
```

页面「接口地址」填 `http://localhost:8787/v1`（`pnpm proxy` 默认端口 8787，被占用时用 `PORT=8791 pnpm proxy`）。
它只监听 127.0.0.1、只代理白名单上游、按 IP 限流、不落盘、不记录 Authorization。

**B. 给线上站点用** —— 部署 [proxy/cloudflare-worker](proxy/cloudflare-worker)，把 Worker 地址填进「接口地址」：

```bash
cd proxy/cloudflare-worker
npx wrangler deploy
# 让密钥只存在服务端（公开部署必须这样，否则任何访客都能从页面里拿走 Key）
npx wrangler secret put UPSTREAM_KEY
npx wrangler deploy          # 设完 secret 必须重新 deploy
curl -s https://<worker>/health | jq   # 确认 mode=server-key
```

> 静态站点无法安全持有密钥：打包进去的 Key 打开 DevTools 就能复制。所以「线上免填 Key」只有 B 这条路。

### 密钥放在哪：三种模式

| 模式 | Key 落点 | 页面里怎么填 | 适合 |
| --- | --- | --- | --- |
| 直连 BYOK | 浏览器 localStorage / sessionStorage | 填厂商地址 + Key | 个人设备，自己用自己的额度 |
| 代理透传 BYOK | 浏览器，代理只做 CORS 中转 | 填代理地址 + Key | 团队共用一个入口，每人自带 Key |
| **代理持 Key** | 只在 Worker 的 `UPSTREAM_KEY` | 填 Worker 地址，**Key 留空** | 公开站点给访客用，前端永不接触密钥 |

设置对话框里「接口地址 / API Key」下面那行 **Key 来源** 就是上表的实时回显，改完立刻能看对不对：
「未配置，当前为本地演示」/「本机浏览器（localStorage / sessionStorage）」+ 掩码 /「代理侧 UPSTREAM_KEY（本机不持有密钥）」。
代理地址上又填了 Key 时算「本机持钥、直传代理」，并额外标注会随标签页失效（`sessionOnlyKey`）。

「代理拿不到 Key」几乎都落在这三种错配上，按顺序自查：

1. 页面里填的地址是不是**厂商**地址，而 Key 只配在了 Worker 里 → 两者必须配对；
2. `curl <worker>/health` 的 `mode` 是 `byok` 说明 `wrangler secret put` 之后**没重新 deploy**，或变量名拼错；
3. 前端留空时**不能**发 `Authorization: Bearer `（空值会被 Header 规范化成 `Bearer`，上游直接 401）——本项目已在 `src/lib/llm.ts` 的 `authHeaders()` 与 Worker 侧同时处理；
4. 地址是 GitHub Pages 上的站点：`/llm/*` 这类相对代理**只在 `pnpm dev` 存在**，线上必须填完整的 Worker 地址。

```bash
pnpm test:worker   # 8 条断言，把上面四类错配变成可复现的用例
```

完整审计（每条成因的判定、P0/P1/P2 清单、四种方案对比）见
[docs/KEY-FLOW-AUDIT.md](docs/KEY-FLOW-AUDIT.md)。

## 校园求助资源（浙江农林大学）

`src/data/campus.ts` 收录了学校官网（2025-06 更新）可查到的联系方式，页面底部必须同时给出**来源链接**与**整理时间**：

| 资源 | 信息 |
| --- | --- |
| 心理健康教育中心 | 学工部直属；东湖校区 208/209、衣锦校区实验大楼 202；行政办公室校卫生所二楼 214 |
| 电话 | 0571-63741140（综合）· 0571-63742101 · 0571-63742103 |
| 预约 | 「智慧浙农林」APP → 首页「心理咨询」→ 填表 → 提交 |
| 邮箱 / 公众号 | xlzx@zafu.edu.cn · 浙农林大心灵绿洲 |
| 校医合作 | 杭州市第七人民医院、临安区第五人民医院 |
| 校医院 | 东湖 0571-63740236 / 0571-63743505；衣锦 0571-61062019 |
| 精神专科 | 临安区第五人民医院 0571-63926149；杭州市第七人民医院 0571-85029595（24h 心理援助热线） |

非本校读者改这一份文件即可换成自己学校的信息（页面结构不用动）。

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
- 话术一页速查（两段式 + 4 组对照 + 禁语）：[docs/VOICE-GUIDE.md](docs/VOICE-GUIDE.md)
- 设计笔记与取舍记录：[docs/DESIGN-NOTES.md](docs/DESIGN-NOTES.md)
- 参考文献（含链接与读法）：[docs/REFERENCES.md](docs/REFERENCES.md)

## 参考文献

完整清单见 [docs/REFERENCES.md](docs/REFERENCES.md)，核心几篇：

- Liu et al. *Towards Emotional Support Dialog Systems* (ACL-IJCNLP 2021, ESConv) — https://aclanthology.org/2021.acl-long.269/
- Zheng et al. *SMILE: Single-turn to Multi-turn Inclusive Language Expansion for Emotional Support Conversation* — https://arxiv.org/abs/2305.00450
- Li et al. *Systematic review and meta-analysis of AI-based conversational agents for promoting mental health and well-being* (npj Digital Medicine, 2023) — https://www.nature.com/articles/s41746-023-00979-5
- Stanley & Brown *Safety Planning Intervention* (2012) — https://pubmed.ncbi.nlm.nih.gov/22466506/
- WHO *Preventing suicide: a resource for media professionals* (2023) — https://www.who.int/publications/i/item/9789240076846
- Kroenke, Spitzer & Williams *PHQ-9 抑郁筛查量表* (J Gen Intern Med, 2001) — https://pubmed.ncbi.nlm.nih.gov/11556941/
- Spitzer et al. *GAD-7 广泛性焦虑量表* (Arch Intern Med, 2006) — https://pubmed.ncbi.nlm.nih.gov/16717171/
- Bastien, Vallières & Morin *Insomnia Severity Index（ISI）* (Sleep Medicine, 2001) — https://pubmed.ncbi.nlm.nih.gov/11438249/
- Qaseem et al. *Management of Chronic Insomnia Disorder in Adults: ACP Guideline*（CBT-I 为一线治疗，2016）— https://pubmed.ncbi.nlm.nih.gov/26054060/
- NICE *NG222 Depression in adults: treatment and management* — https://www.nice.org.uk/guidance/ng222
- NICE *NG225 Self-harm: assessment, management and preventing recurrence* — https://www.nice.org.uk/guidance/ng225
- 教育部《高等学校学生心理健康教育指导纲要》（2018）— http://www.moe.gov.cn/srcsite/A12/moe_1407/s3020/201807/t20180713_342992.html
- 动机式访谈官方资源（OARS 技术说明）— https://www.motivationalinterviewing.org/
- 国家卫生健康委《关于应用「12356」全国统一心理援助热线电话号码的通知》 — https://www.gov.cn/zhengce/zhengceku/202412/content_6994470.htm
- W3C *Web Content Accessibility Guidelines (WCAG) 2.2* — https://www.w3.org/TR/WCAG22/

## License

MIT。原始站点仅用于学习与研究；本仓库为独立实现，未搬运其服务端代码与语料文本。
