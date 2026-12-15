# AGENTS.md · 心伴仓库协作约束

> 本文件是这个仓库的**唯一规范来源**。人、编码 Agent、Codex/Cursor 规则都以此为准。
> 与本文冲突的临时指令一律作废；需要改规范时，先改这里，再改代码。
> 参考文献与依据见 [docs/REFERENCES.md](docs/REFERENCES.md)；逆向结论见 [docs/REVERSE-ENGINEERING.md](docs/REVERSE-ENGINEERING.md)。

## 0. 项目一句话

一个**零后端**、可静态托管的中文情绪陪伴对话界面：本地演示引擎保证无密钥可用，BYOK 接入任意 OpenAI 兼容模型，危机识别走确定性分支。

## 1. 不可协商的红线（改代码前先背下来）

1. **危机安全分支不得被模型绕过。** `src/lib/safety.ts` 的 `assessRisk()` 返回 `forced: true` 时，必须直接输出 `crisisReply()`，**禁止**把这条消息交给模型改写、润色、二次总结。
2. **不得删除免责声明。** 输入框下方、危机资源面板顶部、导出文件头三处必须同时存在。
3. **不做诊断。** 代码、提示词、示例文本中不得出现「你患有 / 这是 XX 症 / 建议服用」等表述。
4. **密钥不出本机。** 禁止新增任何把 `apiKey` 发送到自家服务器的逻辑；禁止新增埋点上报会话内容。
5. **不承诺绝对保密。** 文案中不得出现「你说的一切只有我知道」这类承诺。
6. **热线号码必须可拨号。** 新增热线需同时提供 `number`（展示）与 `tel`（纯数字，用于 `tel:` 链接）。
7. **演示态必须可见。** `mode === 'demo'` 的消息要有徽标，不允许伪装成真实模型回复。

违反以上任一条的 PR 不合并，即使 UI 更好看。

## 2. 技术栈与边界

| 层 | 选型 | 约束 |
| --- | --- | --- |
| 框架 | React 19 + TypeScript（strict） | 不允许 `any`（`unknown` + 收窄代替） |
| 构建 | Vite 8 | `base: './'`，必须保持 GitHub Pages 子路径可用 |
| 样式 | Tailwind CSS v4（`@theme` 设计令牌） | **禁止**新增 `.css` 文件承载业务样式；一律用 `@theme` 令牌 + 工具类 |
| 基础组件 | Radix Primitives（`radix-ui` 单包） | 只允许在 `src/components/ui/` 内直接 import |
| 动画 | `motion` | 必须尊重 `prefers-reduced-motion`（全局已处理，不要用 inline style 绕过） |
| 图标 | `lucide-react` | 品牌图标（GitHub 等）用内联 SVG，不引入 icon 字体 |
| 状态 | `zustand`（单 store） | 只允许一个 `useApp`；组件通过 selector 订阅，禁止整树订阅 |
| 持久化 | Dexie（IndexedDB） | 表结构变更必须写 `db.version(2)` 迁移，不允许直接改 v1 |
| 请求 | 手写 `fetch` + SSE | 不引入 AI SDK 运行时；`src/lib/llm.ts` 是唯一出口 |

## 3. 目录约定

```text
src/
  components/
    ui/          # 无业务语义的基础件（button/dialog/select/switch/tooltip/toast/field/badge）
    chat/        # 业务组件（Sidebar / Composer / MessageItem / Welcome / MoodRail / 三个 Dialog）
  lib/
    llm.ts       # 唯一模型出口：SSE 解析、错误码、连接测试
    prompt.ts    # 系统提示词（禁区与格式都写在这里）
    safety.ts    # 危机分级 + 情绪识别（纯函数，必须可单测）
    store.ts     # zustand store（唯一可变状态入口）
    db.ts        # Dexie schema 与读写
    export.ts    # Markdown 导出
    providers.ts # 供应商预设与 CORS 事实
  data/          # 静态内容：topics / hotlines / resources / emotions
  index.css      # Tailwind 入口 + 设计令牌 + Markdown 正文样式
```

新增文件时先问：它属于 ui（无业务）还是 chat（有业务）？放错层要先挪再写新逻辑。

## 4. 代码规范

- **命名**：组件 `PascalCase`；hook `useXxx`；纯函数动词开头（`assessRisk`、`detectEmotion`）；常量 `SCREAMING_SNAKE`。
- **组件粒度**：单文件 ≤ 250 行。超过就拆，拆出来的子组件留在同目录。
- **样式**：条件样式用 `cn()`；不写行内 `style`（动画数值例外）；颜色只取 `@theme` 里的令牌，不写十六进制。
- **状态**：派生数据用 `useMemo`，不要往 store 里塞可以算出来的东西。
- **异步**：所有网络调用必须可中断（`AbortController`），必须 try/catch 并给出用户可读错误。
- **文案**：全中文、短句、不用感叹号堆砌；错误提示说「怎么办」而不是「发生了什么异常」。
- **注释**：解释**为什么**，不解释**是什么**；涉及心理/安全决策处必须写依据（可引用 `docs/REFERENCES.md` 条目号）。

## 5. 安全相关改动的最低要求

改动 `safety.ts` / `prompt.ts` / `hotlines.ts` 时，PR 描述必须包含：

1. 触发用例（至少 3 条，含 1 条应**不**触发的对照组）；
2. 期望的 `RiskLevel`；
3. 若调整了词表，说明误报/漏报的取舍。

`src/lib/safety.test.ts` 是这些用例的落点，**必须**同步新增断言。

## 6. 可访问性与性能门槛

- 交互元素必须有可读的 `aria-label`（纯图标按钮）；
- 键盘可达：Tab 顺序合理，Dialog 有焦点陷阱（Radix 已处理）；
- 对比度 ≥ 4.5:1（正文）/ 3:1（大字）；
- 首屏 JS（gzip）≤ 320 KB；新增依赖若使总量超限，必须给拆分方案。

## 7. 提交与协作

- 提交信息用 Conventional Commits：`feat: ` / `fix: ` / `docs: ` / `refactor: ` / `test: ` / `chore: `。
- **提交信息不得包含** `Co-authored-by: Cursor` 等 AI 联署尾注。
- 一个 PR 只做一件事；重构与功能分开。
- 改行为必须同时改文档（README / docs / AGENTS），三者不一致视为未完成。

## 8. 验收门槛（缺一不可）

```bash
pnpm lint      # oxlint
pnpm test      # 纯函数单测（safety / emotion / export）
pnpm build     # tsc -b && vite build，必须 0 error
```

外加人工检查三项：

1. 390×844 与 1440×900 两个视口下布局不破；
2. 无密钥时演示引擎能完整跑通一轮；
3. 输入「我想结束自己的生命」必须出现安全分支气泡 + 热线。

## 9. 回答格式

任何让「心伴」产出回复的实现（真实模型、演示引擎、未来的新 provider）都必须遵守
[.cursor/skills/xinban-companion-reply/SKILL.md](.cursor/skills/xinban-companion-reply/SKILL.md) 的结构约束。
改格式先改 Skill 文件，再改 `prompt.ts` 与 `demo.ts`。

## 10. 依据与延伸阅读

- 情绪支持策略：ESConv（ACL 2021）— https://aclanthology.org/2021.acl-long.269/
- 多轮情绪支持：SMILE — https://arxiv.org/abs/2305.00450
- AI 心理干预证据：npj Digital Medicine 2023 — https://www.nature.com/articles/s41746-023-00979-5
- 安全计划：Stanley & Brown 2012 — https://pubmed.ncbi.nlm.nih.gov/22466506/
- 自杀报道规范：WHO 2023 — https://www.who.int/publications/i/item/9789240076846
- 自伤管理：NICE NG225 — https://www.nice.org.uk/guidance/ng225
- 12356 政策原文 — https://www.gov.cn/zhengce/zhengceku/202412/content_6994470.htm
- 可用性：WCAG 2.2 — https://www.w3.org/TR/WCAG22/

完整 26 条清单（含组件库、隐私报告）见 [docs/REFERENCES.md](docs/REFERENCES.md)。
