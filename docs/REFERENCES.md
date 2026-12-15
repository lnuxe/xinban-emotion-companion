# 参考文献与资料清单

> 这份清单不只列链接，还说明「为什么读它、读哪一部分、怎么落到本项目代码里」。
> 标注 ✅ 的链接在编写时实测可访问（HTTP 200）。

## 一、情绪支持对话（决定「怎么说」）

1. ✅ **Liu, S., et al. _Towards Emotional Support Dialog Systems._ ACL-IJCNLP 2021.**
   https://aclanthology.org/2021.acl-long.269/
   ESConv 数据集，提出情感支持对话的八类策略（提问、重述、反映、自我披露、肯定与安抚、提供建议、信息、其它）。
   **落点**：src/lib/prompt.ts 里「先承接情绪 → 只做一件事 → 给一个今天能做完的动作 → 留一个开放问题」就是这八类策略的压缩版；演示引擎的三段式骨架同源。

2. ✅ **Zheng, C., et al. _SMILE: Single-turn to Multi-turn Inclusive Language Expansion for Emotional Support Conversation._**
   https://arxiv.org/abs/2305.00450
   用 LLM 把单轮情绪求助扩展成多轮支持对话，并给出多轮质量评估思路。
   **落点**：本项目「真实模型 / 本地演示」双引擎都要求多轮语境（store 里保留最近 14 轮），而不是单轮问答。

3. ✅ **Sharma, A., et al. _Towards Understanding Counseling Conversations._**
   https://arxiv.org/abs/2005.00633
   咨询对话中的行为标注与「来访者 vs 咨询师」话轮结构分析。
   **落点**：消息列表按话轮渲染、用户侧情绪标注与助手侧回复分离，不把两边混成一个气泡。

## 二、AI 与心理健康（决定「能做到什么、不能做什么」）

4. ✅ **Li, H., Zhang, R., Lee, Y.-C., Kraut, R. E., & Mohr, D. C. _Systematic review and meta-analysis of AI-based conversational agents for promoting mental health and well-being._ npj Digital Medicine, 2023.**
   https://www.nature.com/articles/s41746-023-00979-5
   结论要点：对话式 AI 对抑郁/焦虑症状有小到中等效应，但研究异质性大、随访短、对照弱。
   **落点**：README 与设置面板都明确「不是治疗、不做诊断」，避免把效应量当成疗效承诺。

5. **Reeves, B., & Nass, C. _The Media Equation._ 1996（CASA 范式）**
   人会对计算机施加社会规则（礼貌、性别刻板印象、互惠）。
   **落点**：为什么陪伴类产品必须显式声明「它是程序」——界面上保留「本地演示 / 已接入模型」状态标识，不做拟人化暗示。

## 三、危机与自伤（��定「什么时候必须打断对话」）

6. ✅ **Stanley, B., & Brown, G. K. _Safety Planning Intervention: A Brief Intervention to Mitigate Suicide Risk._ Cognitive and Behavioral Practice, 2012.**
   https://pubmed.ncbi.nlm.nih.gov/22466506/
   安全计划六步：预警信号、应对策略、分散注意力的人/场所、可求助的人、专业人士与机构、让环境更安全。
   **落点**：src/lib/safety.ts 的 critical 分支「把危险物品放到拿不到的地方 / 给一个真实的人打电话 / 拨打热线」就是安全计划的急救压缩。

7. ✅ **WHO. _Preventing suicide: a resource for media professionals, 2023 update._**
   https://www.who.int/publications/i/item/9789240076846
   安全报道原则：不描述方法、不渲染细节、提供求助信息、不简化归因。
   **落点**：安全回复里只出现「药、刀、绳子等」这类类别词，不给具体方式与剂量；不写「他这样做是因为……」的单一归因。

8. ✅ **NICE. _NG225 Self-harm: assessment, management and preventing recurrence._ 2022.**
   https://www.nice.org.uk/guidance/ng225
   自伤后的评估与随访要求，强调「不评判的沟通」与「不要只给热线就结束」。
   **落点**：crisisReply 先共情再给渠道，且追问「今天剩下的时间哪一段最难熬」，而不是甩一个号码了事。

9. ✅ **国家卫生健康委《关于应用「12356」全国统一心理援助热线电话号码的通知》（2024-12）**
   https://www.gov.cn/zhengce/zhengceku/202412/content_6994470.htm
   全国统一心理援助热线 12356 的政策依据。
   **落点**：src/data/hotlines.ts 首条即 12356，并在危机回复、输入框下方免责声明中出现。

10. ✅ **988 Suicide & Crisis Lifeline（美国）** https://988lifeline.org/
    海外场景的等效渠道；本项目热线表覆盖大陆 / 台湾 / 香港 / 美 / 英。

## 四、对话界面与可用性（决定「长什么样、怎么用」）

11. ✅ **W3C. _Web Content Accessibility Guidelines (WCAG) 2.2._**
    https://www.w3.org/TR/WCAG22/ ／速查 https://www.w3.org/WAI/WCAG22/quickref/
    对比度、焦点可见、键盘可达、动效可关闭。
    **落点**：全局 :focus-visible 焦点环；prefers-reduced-motion 下动画时长归零；所有图标按钮带 aria-label；输入框回车/Shift+回车语义明确。

12. ✅ **Nielsen Norman Group. _Chatbots: UX design guidelines._**
    https://www.nngroup.com/articles/chatbots/
    聊天机器人可用性：可见的系统状态、可预期的输入、错误可恢复、不要假装是人。
    **落点**：顶部状态点 + 模型名、失败气泡标注「模型失败已降级」、停止/重试按钮、演示态徽标。

## 五、平台政策（决定「提示词里写什么禁区」）

13. ✅ **OpenAI Usage Policies** https://openai.com/policies/usage-policies/
14. ✅ **Anthropic Usage Policy** https://www.anthropic.com/legal/aup
    两家都要求对自伤内容给出求助资源、不提供方法与鼓励。
    **落点**：buildSystemPrompt 的「你的边界」段落与 crisisReply 的固定措辞。

## 六、工程与组件库（决定「用什么搭」）

15. ✅ [assistant-ui](https://github.com/assistant-ui/assistant-ui) — React AI 对话 UI 全栈组件，shadcn 生态。
16. ✅ [prompt-kit](https://github.com/ibelick/prompt-kit) — prompt 输入 / 消息 / markdown 等零散件。
17. ✅ [shadcn-chat](https://github.com/jakobhoeg/shadcn-chat) — 早期聊天组件集合（已停更，仅对照）。
18. ✅ [shadcn/ui](https://github.com/shadcn-ui/ui) — 复制粘贴式组件与 cva + cn 模式。
19. ✅ [Radix Primitives](https://github.com/radix-ui/primitives) — 无样式可访问性原语。
20. ✅ [Vercel AI SDK](https://github.com/vercel/ai) — 流式与多 provider 编排。
21. ✅ [react-markdown](https://github.com/remarkjs/react-markdown) · [remark-gfm](https://github.com/remarkjs/remark-gfm)
22. ✅ [motion](https://github.com/motiondivision/motion)（Framer Motion）
23. ✅ [Dexie](https://dexie.org) — IndexedDB。
24. ✅ [lucide](https://lucide.dev) — 图标。
25. ✅ [Tailwind CSS v4](https://tailwindcss.com/docs) — @theme 与 @custom-variant。

## 七、隐私与伦理（持续待办）

26. **Mozilla Foundation. _Privacy Not Included: AI Companions._ 2024.**
    https://foundation.mozilla.org/privacynotincluded/
    对「AI 伴侣」类应用的隐私与情感依赖风险审查。
    **落点**：不做拟人化营销文案；密钥与对话默认不出本机；导出即用户可控的本地文件。

> 引用规范：学术条目按「作者. 标题. 会议/期刊, 年份. URL」；工程条目直接用仓库/文档链接。新增引用请同时更新本文件与 README 的「参考文献」小节。
