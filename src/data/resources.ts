export interface GroundingStep {
  title: string
  detail: string
}

export const GROUNDING_54321: GroundingStep[] = [
  { title: '5 样看得见的东西', detail: '环顾四周，说出 5 个你能看见的物体：灯、杯子、门把手……' },
  { title: '4 样摸得到的东西', detail: '桌面、衣料、头发、椅背——注意它们的温度和质地。' },
  { title: '3 个听得到的声音', detail: '空调声、走廊脚步、自己的呼吸。' },
  { title: '2 个闻得到的气味', detail: '空气、洗衣液、咖啡。闻不到也没关系，想一个你喜欢的味道。' },
  { title: '1 件此刻能对自己说的话', detail: '比如：“现在很难，但我正在让自己慢下来。”' },
]

export const SELF_HELP = [
  {
    title: '4-7-8 呼吸',
    desc: '吸气 4 秒、屏息 7 秒、呼气 8 秒，做 4 轮。用于焦虑上头、心跳加快时。',
    tag: '2 分钟',
  },
  {
    title: '5-4-3-2-1 着陆',
    desc: '用五感把注意力拉回当下，适合解离、脑中反复回放时。',
    tag: '3 分钟',
  },
  {
    title: '情绪命名',
    desc: '把感受写成“我现在感到___，因为___”。命名本身会降低杏仁核活跃度。',
    tag: '1 分钟',
  },
  {
    title: '两小时小目标',
    desc: '只挑一件两小时内能完成的事，做完再决定下一步。用于拖延与学业焦虑。',
    tag: '立刻',
  },
]
