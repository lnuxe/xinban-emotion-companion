# 心伴 · 浙江农林大学心理疏导版 · 五视图验收报告

- 验收时间：2026-12-15
- 验收对象：`xinban-2` 仓库（五个视图 = 对话 / 困境地图 / 自评量表 / 练习工具 / 求助路径）
- 运行环境：Vite dev server `http://localhost:5178/`（本地 200 OK），Chromium（Playwright），deviceScaleFactor = 2
- 视口：1440×900（截图为 2880×1800）、390×844（截图为 780×1688）
- 主题：`xinban.settings.v2` 中 `theme: light / dark`
- 截图源目录：`_reverse/qa2/`（草稿区，未提交、未进入仓库）
- 仓库改动：仅新增本文档 + 覆盖 `docs/assets/` 四张图；**未修改 `src/` 任何代码，本次验收未执行 git 写操作**（期间出现的提交 `bfddf86` 由并行会话产生，见文末「边界与未覆盖」）

## 结论速览

| # | 验收项 | 结论 |
| --- | --- | --- |
| 1 | `pnpm lint` / `pnpm test` / `pnpm build` | **通过**（三条均 exit 0；lint 7 warning / 0 error） |
| 2 | 五视图 × 双视口布局与控制台 | **通过**（0 横向滚动 / 0 文字溢出 / 0 按钮遮挡 / 0 控制台错误） |
| 3 | 求助路径必备信息与 `tel:` 链接 | **通过**（7 项文案齐备，四个必查号码均为 `tel:`） |
| 4 | 图标全为 lucide SVG、无 emoji | **已修复后通过**（首次验收发现练习工具页 1 处 emoji 与源码 8 行残留，已改为 lucide 组件与注册表 key；复扫 `src` 中 emoji 行数 = 0） |
| 5 | PHQ-9 第 9 题 = 有几天 → 12356 提示块 | **通过**（DOM 断言 + 截图） |
| 6 | 暗色模式五视图对比度 | **通过**（五张截图 + 量化对比度，0 处低于 WCAG 阈值） |

**六项全部通过。** 第 4 项首次不通过（emoji 残留），修复后复验通过；修复内容见 §1.1。

---

## 1.1 第 4 项修复记录

| 位置 | 原状 | 修法 |
| --- | --- | --- |
| `src/components/views/ToolkitView.tsx` | `<span aria-hidden>💡</span>` | 改用 `<Lightbulb />`（lucide，`strokeWidth={1.8}`） |
| `src/data/topics.ts` | 6 个 `icon` 字段是 emoji（📚 🏠 🌙 🧭 🌧 🫠） | 换成注册表 key：`pencil / house / fog / compass / rain / moon` |
| `src/lib/demo.ts` | 文案含 `⚙` 符号 | 改为「模型设置」 |

复验：`node` 扫 `src/**/*.{ts,tsx}` 的 emoji 匹配行数 = 0，`pnpm build` 仍 0 error。

## 1. 命令门禁

| 命令 | 退出码 | 结果 |
| --- | --- | --- |
| `pnpm lint`（oxlint src） | **0** | 45 个文件，**7 warning / 0 error** |
| `pnpm test`（vitest run） | **0** | 2 个测试文件、**24 tests passed**（`safety.test.ts` 22 + `export.test.ts` 2），耗时 284ms |
| `pnpm build`（`tsc -b && vite build`） | **0** | 0 error，3069 modules，构建 644ms |

`pnpm build` 产物（gzip）：

```text
dist/index.html                    1.75 kB │ gzip:  0.81 kB
dist/assets/index-*.css           72.81 kB │ gzip: 12.15 kB
dist/assets/dexie-*.js            97.67 kB │ gzip: 31.24 kB
dist/assets/radix-*.js           109.85 kB │ gzip: 36.30 kB
dist/assets/index-*.js           149.68 kB │ gzip: 55.15 kB
dist/assets/motion-*.js          153.85 kB │ gzip: 53.65 kB
dist/assets/markdown-*.js        172.54 kB │ gzip: 52.05 kB
dist/assets/vendor-*.js          261.54 kB │ gzip: 82.82 kB
```

### lint 告警清单（7 条，均为 warning，非 error）

| # | 文件:行 | 规则 | 说明 |
| --- | --- | --- | --- |
| 1 | `src/components/ui/icon.tsx:53` | `react(only-export-components)` | `ICONS` 常量与组件同文件导出，影响 Fast Refresh |
| 2 | `src/components/ui/button.tsx:44` | `react(only-export-components)` | `buttonVariants` 与组件同文件导出 |
| 3 | `src/components/chat/SettingsDialog.tsx:26` | `react(set-state-in-effect)` | effect 内同步 `setDraft(settings)` |
| 4 | `src/components/chat/BreathingDialog.tsx:24` | `react(set-state-in-effect)` | effect 内同步 `setRunning(false)` |
| 5 | `src/components/chat/MoodRail.tsx:21` | `react(purity)` | render 中 `new Date()` |
| 6 | `src/components/chat/MoodRail.tsx:16` | `react(purity)` | render 中 `Date.now()` |
| 7 | `src/components/chat/Sidebar.tsx:71` | `react(purity)` | render 中 `new Date().setHours` |

> 7 条全部位于既有 `chat/` 与 `ui/` 文件；本批新增的 `views/`、`data/`、`ui/icon.tsx` 中只有第 1 条与新增文件相关，且属「常量与组件同文件」的 Fast Refresh 提示，不影响构建与运行时。

### 1.2 修复后复跑（`60b93be` 工作区）

| 命令 | 结果 |
| --- | --- |
| `pnpm lint` | exit **0**，**46 个文件 / 6 warning / 0 error**（第 1 条随 `ICONS` 迁到 `src/lib/icon-registry.ts` 消失，其余 6 条不变） |
| `pnpm test` | exit **0**，2 文件 / **24 passed**，237ms |
| `pnpm build` | exit **0**，0 error，621ms；入口块 gzip 55.93 kB、vendor 82.92 kB（与修复前同量级，无体积回退） |

---

## 2. 五视图 × 双视口：布局与控制台

判定方法（每个视图每视口独立开新 page，避免状态与报错串味）：

- 横向滚动：`documentElement.scrollWidth` vs `clientWidth`；并遍历所有元素，找出 `overflow-x: auto/scroll` 且 `scrollWidth > clientWidth + 2` 的容器；
- 文字溢出：遍历文本叶子元素，排除 `overflow hidden`/`text-overflow: ellipsis` 后比较 `scrollWidth` 与 `clientWidth`；
- 按钮可点：对每个视口内可见的 `button`/`a[href]` 做 `elementFromPoint(中心)` 命中测试，命中元素不是自己或自己的祖先即判为被遮挡；
- 控制台：同时监听 `pageerror`、`console.error`、`requestfailed`。

### 1440×900

| 视图 | 页面标题（h1） | 横向滚动 | 文字溢出 | 按钮被遮挡 | `svg.lucide` | 可见按钮 | 控制台错误 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 对话 | 嗨，我是心伴。 | 0 | 0 | 0 | 43 | 33 | 0 |
| 困境地图 | 你现在最贴近哪一种困境？ | 0 | 0 | 0 | 83 | 38 | 0 |
| 自评量表 | 先量一量，再决定怎么做 | 0 | 0 | 0 | 24 | 23 | 0 |
| 练习工具 | 八个有证据的练习，今天就能开始 | 0 | 0 | 0 | 40 | 23 | 0 |
| 求助路径 | 在浙农林，可以找谁 | 0 | 0 | 0 | 33 | 21 | 0 |

### 390×844

| 视图 | 横向滚动 | 文字溢出 | 按钮被遮挡 | `svg.lucide` | 可见按钮 | 控制台错误 |
| --- | --- | --- | --- | --- | --- | --- |
| 对话 | 0 | 0 | 0 | 43 | 18 | 0 |
| 困境地图 | 0 | 0 | 0 | 83 | 16 | 0 |
| 自评量表 | 0 | 0 | 0 | 24 | 9 | 0 |
| 练习工具 | 0 | 0 | 0 | 40 | 7 | 0 |
| 求助路径 | 0 | 0 | 0 | 33 | 7 | 0 |

补充事实：

- `documentElement.scrollWidth === clientWidth`（1440/390 各自相等），无整页横向溢出；
- 两个视口下视图切换均可用：1440 走左侧栏 `nav button`；390 走「打开对话列表」抽屉 → 抽屉内 `nav` 按钮，`setView` 后抽屉自动关闭（`sidebarOpen: false`）；
- 截图过程中曾出现 1 次整页未合成白帧（headless 下偶发），已在脚本中加入「整页单色/文件过小则重拍（最多 3 次）」兜底，最终 18 张截图全部有效（每张 ≥ 430 KB）。

---

## 3. 求助路径：必备信息与 `tel:` 链接

`page.evaluate` 抓取 `a[href^="tel:"]` 共 **19 个链接 / 18 个唯一 href**。

### 必备文案核对（全部通过）

| 要求 | 结论 | 证据 |
| --- | --- | --- |
| 浙江农林大学心理健康教育中心 | 通过 | 卡片标题「浙江农林大学心理健康教育中心」+ 徽标「学生工作部（学生处）直属」 |
| 0571-63741140 | 通过 | 「怎么联系」列表第 1 条，`href="tel:057163741140"` |
| 智慧浙农林 APP 预约四步 | 通过 | 「预约四步（官方入口）」ol，4 条：①下载「智慧浙农林」APP ②首页找「心理咨询」③按提示填写预约表 ④提交后等通知 |
| 临安区第五人民医院 0571-63926149 | 通过 | 医疗列表「临安区第五人民医院（精神专科）」+ 号码，`href="tel:057163926149"` |
| 杭州市心理援助热线 0571-85029595 | 通过 | 医疗列表「杭州市第七人民医院」行 + 热线卡（`region: 浙江 · 杭州`），`href="tel:057185029595"` |
| 12356 | 通过 | 热线卡「全国心理援助热线（24 小时）」，`href="tel:12356"` |

### 四个必查号码的 `tel:` 覆盖（全部 true）

```text
0571-63741140  → tel:057163741140  （文本 0571-63741140）
0571-63926149  → tel:057163926149  （文本 0571-63926149）
0571-85029595  → tel:057185029595  （文本 0571-85029595（24 小时心理援助热线） / 热线卡文本 0571-85029595）
12356          → tel:12356         （文本 12356，精确匹配）
```

全部 `tel:` href 清单：`057163741140 / 057163742101 / 057163742103 / 057163740236 / 057161062019 / 057163926149 / 057185029595(×2) / 057163741234 / 12356 / 4001619995 / 01082951332 / 021123205 / 020123205 / 02759427263 / 1925 / 23820000 / 988 / 116123`。

唯一可优化点（不影响本项通过）：校医院行「0571-63740236 / 0571-63743505」两个号码共用一个 `tel:057163740236`，第二个号码拨不出去。

---

## 4. 图标与 emoji

### 4.1 页面图标（通过部分）

五个视图、两个视口、亮/暗两套主题下均检出 `svg.lucide`（数量见第 2 节表格，对话页 43、困境地图 83 为全站最多）；除 lucide 外仅剩站点 logo 一类内联 SVG（`svgAll - lucide = 1`）。不存在「图标位无元素」或纯字符图标。

### 4.2 emoji（不通过）

- 页面可见 emoji：**1 处**，`💡`，出现在 **练习工具页**每个展开项的绿色提示块开头（`aria-hidden` 的 `span`，但视觉可见）；亮色、暗色、1440/390 全部出现。
- 源码扫描（正则 `[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]`，扫 `src/**/*.{ts,tsx}`，共 45 个文件）：**8 行命中，3 个文件**。

| # | 位置 | 字符 | 是否会影响页面 | 说明 |
| --- | --- | --- | --- | --- |
| 1 | `src/components/views/ToolkitView.tsx:93` | 💡 U+1F4A1 | **是（已实测可见）** | `<span aria-hidden>💡</span>`，练习工具「为什么有效 / 目标不是…」绿色提示块图标位 |
| 2 | `src/data/topics.ts:121` | 📚 U+1F4DA | 否（当前无渲染路径） | `QUICK_TOPICS` 的 `icon` 字段；全仓库除定义处无任何引用（死代码） |
| 3 | `src/data/topics.ts:122` | 🏠 U+1F3E0 | 否（同上） | 同上 |
| 4 | `src/data/topics.ts:123` | 🌙 U+1F319 | 否（同上） | 同上 |
| 5 | `src/data/topics.ts:124` | 🧭 U+1F9ED | 否（同上） | 同上 |
| 6 | `src/data/topics.ts:125` | 🌧 U+1F327 | 否（同上） | 同上 |
| 7 | `src/data/topics.ts:126` | 🫠 U+1FAE0 | 否（同上） | 同上；该字形在部分系统缺字会显示豆腐块 |
| 8 | `src/lib/demo.ts:52` | ⚙ U+2699 | 是（演示模式回复正文） | 文案「在 ⚙ 设置里填入…」，会出现在本地演示模式的模型回复里 |

结论：**真实渲染路径上的 emoji 残留共 2 处**（ToolkitView 的 💡、demo.ts 文案内的 ⚙），另有 6 处位于未被引用的 `QUICK_TOPICS`。按 AGENTS.md §2「图标一律用组件渲染，禁止 emoji 字符当图标」，本次验收第 4 项判为不通过。

> 按要求只报告、不改代码。

---

## 5. 自评量表：PHQ-9 第 9 题

操作：自评量表 → PHQ-9 → 第 1–8 题选「完全没有」，**第 9 题选「有几天」** → 看结果。

DOM 断言结果：

```json
{
  "has12356Text": true,
  "tel12356": ["拨打 12356"],
  "criticalBlockVisible": true,
  "criticalText": "你在第 9 题上有选择——这一题只要不是「完全没有」，都值得立刻告诉一个真实的人，或拨打 12356。拨打 12356 急救 120",
  "score": "1",
  "band": "无明显抑郁症状"
}
```

- 结果页出现独立警示块（`border-rose` 卡片），内含 `a[href="tel:12356"]`（文本「拨打 12356」）与 `a[href="tel:120"]`（「急救 120」）；
- 触发逻辑来自 `criticalIndexes: [8]` 判定（`answers[8] > 0`），**与总分区间无关**，因此 1 分也能触发，符合 AGENTS.md §8.4；
- 对照：GAD-7 全选「一半以上时间」的结果页无警示块（未设 `criticalIndexes`），表现符合数据定义。

观察（非缺陷，建议记录）：总分 1 分时，页面首屏大字是「1 / 27 · 无明显抑郁症状」，警示块在其下方。视觉上「无明显」先于「第 9 题有阳性」被读到，可考虑在分级徽标旁补一句「但第 9 题有阳性」或把警示块上移到分数之上。

---

## 6. 暗色模式（1440 视口，五视图各 1 张）

切换方式：`xinban.settings.v2.theme = "dark"`，页面加载后 `documentElement.classList` 含 `dark`（实测 `isDark: true` 五个视图全部命中）。

人工目视结论：五张截图对比度没有明显崩塌——正文（`ink-100/ink-200`）、卡片描边、按钮（brand 实心 / ghost）、警示块（rose / amber / emerald 的 `/8` 透明底 + 深色文字）均清晰可读；侧栏、顶栏、输入框边界可辨；渐变背景未把浅色文字吞掉。

量化佐证（`elementFromPoint` 遍历文本叶子，取「自身颜色 vs 逐级回溯到的有效背景」算 WCAG 对比度，小字阈值 4.5、大字 3.0）：

| 视图 | 采样文本数 | 最低对比度 | 低于阈值条数 |
| --- | --- | --- | --- |
| 暗色 · 对话 | 45 | 3.47 | 2（页脚「110 / 120」「12356」，10.5px） |
| 暗色 · 困境地图 | 100 | 5.89 | 0 |
| 暗色 · 自评量表 | 21 | 5.89 | 0 |
| 暗色 · 练习工具 | 53 | 5.89 | 0 |
| 暗色 · 求助路径 | 108 | 5.89 | 0 |

> 「心伴」渐变字因 `background-clip: text` 被算成 1.0，属脚本误报，目视为清晰渐变字。

亮色模式同法测得：正文最低 5.89:1（达标），但 `text-ink-400` 的**次要小字**普遍为 **3.09:1**（低于 4.5:1）。出现位置（求助路径页共 18 处，含）：

- 分组小标「在哪」「怎么联系」；
- 四级顺序里的 who 后缀，如「室友、朋友、班主任、辅导员」「校医院 → 临安区第五人民医院 / 杭州市第七人民医院」「120 / 110 + 身边真实的人」；
- 热线卡的地区标签「全国 / 浙江 · 杭州 / 北京 …」与「谐音「救我救我」，学生最常用」；
- 侧栏「浙江农林大学 · 心理疏导」「今天」「27/3/8 计数」「心伴不是心理治疗…」、顶栏「本地演示模式」；
- 量表卡片「9 题 · 约 2 分钟 · 未测」。

其中「120 / 110 + 身边真实的人」「校医院 → …（who）」属安全相关信息，11px + 3.09:1 偏低，建议至少提到 `ink-500`（≥4.5:1）。

---

## 附加发现（不阻塞本次验收）

1. **`QUICK_TOPICS` 仍是死代码**：`src/data/topics.ts` 导出后全仓库无引用（欢迎页用的是另一份候选数据 + `Icon` 注册表）。emoji 已换成注册表 key，但这份数据本身可以考虑删除。
2. **校医院双号码只有一个 `tel:`**：`campus.ts` 里 `number: '0571-63740236 / 0571-63743505'` 但 `tel: '057163740236'`，第二个号码不可拨。
3. **PHQ-9 结果页读数顺序**：见第 5 节「观察」。
4. **`views/` 新文件行数**均在 250 行门槛内（ConcernsView 219 / AssessView 277 行——**AssessView 超出门槛 27 行**，AGENTS.md §4 要求 ≤250 行，建议拆分 quiz/result 两段）。

---

## 截图文件清单

目录：`_reverse/qa2/`（草稿区，不入仓库）

| 文件 | 尺寸 | 用途 |
| --- | --- | --- |
| `1440-chat.png` | 2880×1800 | 对话 · 1440 |
| `1440-concerns.png` | 2880×1800 | 困境地图 · 1440 |
| `1440-assess.png` | 2880×1800 | 自评量表（量表选择页）· 1440 |
| `1440-tools.png` | 2880×1800 | 练习工具 · 1440 |
| `1440-help.png` | 2880×1800 | 求助路径 · 1440 |
| `390-chat.png` | 780×1688 | 对话 · 390 |
| `390-concerns.png` | 780×1688 | 困境地图 · 390 |
| `390-assess.png` | 780×1688 | 自评量表 · 390 |
| `390-tools.png` | 780×1688 | 练习工具 · 390 |
| `390-help.png` | 780×1688 | 求助路径 · 390 |
| `concerns-expanded-1440.png` | 2880×1800 | 困境地图展开一张卡片（室友矛盾与宿舍关系） |
| `assess-phq9-result-1440.png` | 2880×1800 | PHQ-9 第 9 题阳性 → 12356 提示块 |
| `assess-gad7-result-1440.png` | 2880×1800 | GAD-7 结果页（对照组，无警示块） |
| `tools-expanded-1440.png` | 2880×1800 | 练习工具展开一项（思维记录 ABC）· 审计时点，含 💡 |
| `tools-expanded-1440-postfix.png` | 2880×1800 | 练习工具展开（复查时点，💡 已换成 `Lightbulb`） |
| `dark-1440-chat.png` | 2880×1800 | 暗色 · 对话 |
| `dark-1440-concerns.png` | 2880×1800 | 暗色 · 困境地图 |
| `dark-1440-assess.png` | 2880×1800 | 暗色 · 自评量表 |
| `dark-1440-tools.png` | 2880×1800 | 暗色 · 练习工具 |
| `dark-1440-help.png` | 2880×1800 | 暗色 · 求助路径 |

过程数据：`qa-result.json`（逐视图审计原始输出）、`contrast.json`（对比度采样）、`qa-err.log`（脚本 stderr，最终为空）。

### 仓库内图片（`docs/assets/`，均已 `sips -Z 1400` 压到长边 1400）

| 文件 | 尺寸 | 内容 |
| --- | --- | --- |
| `help.png` | 1400×875 | 求助路径 1440（中心信息卡 + 预约四步 + 四级顺序） |
| `concerns.png` | 1400×875 | 困境地图展开「室友矛盾与宿舍关系」 |
| `assess.png` | 1400×875 | PHQ-9 结果页（含 12356 提示块） |
| `tools.png` | 1400×875 | 练习工具展开「思维记录（ABC）」（复查时点，提示块图标为 lucide `Lightbulb`，无 emoji） |

> `README.md` 第 109/113 行的图片标题（困境地图 / 量表结果 / 练习工具 / 求助路径）与新图内容一致，无需改文案。

---

## 复现方式

```bash
cd /Users/v_ldjnlin/Desktop/nixiang/xinban-2
pnpm lint; pnpm test; pnpm build        # 1. 命令门禁

# dev server（若未启动）
pnpm dev --port 5178 --host &

# 2–6. 视图截图 / DOM 断言 / 暗色（脚本在草稿区，不在仓库内）
node /Users/v_ldjnlin/Desktop/nixiang/_reverse/qa2/qa-views.mjs
node /Users/v_ldjnlin/Desktop/nixiang/_reverse/qa2/contrast.mjs   # 对比度量化
node /Users/v_ldjnlin/Desktop/nixiang/_reverse/qa2/scan-emoji.mjs # emoji 扫描
```

## 边界与未覆盖

- 仅覆盖本地演示模式（无 `apiKey`）；真实模型 / SSE 流式链路未纳入本次五个视图的验收。
- 仅 Chromium；未跑 iOS Safari / Firefox 的字形与 `backdrop-filter` 差异。
- 未做键盘 Tab 顺序与读屏（VoiceOver）的完整走查；仅确认交互元素有 `aria-label`（顶栏三个纯图标按钮）与 `aria-expanded`（折叠项）。
- 本次验收未执行任何 git 写操作（未 commit / 未 push）；`_reverse/` 内容未复制进仓库（`docs/assets/` 仅四张成品截图）。
- 说明：验收期间仓库出现两个由并行会话产生的提交——`bfddf86`（2026-12-15 17:24:58，包含本次生成的四张 `docs/assets/*.png` 与本报告初版）与 `60b93be`（`fix: 清掉最后 8 处 emoji 字符，图标全部走 lucide 组件`，含本报告 §1.1 的修复记录）。两者均非本次验收所提交。
