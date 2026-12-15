/**
 * 自评量表（筛查用，非诊断）
 * ------------------------------------------------------------
 * PHQ-9 / GAD-7 / ISI 均为公开的筛查工具，只用于「自我觉察 + 决定要不要找人聊」，
 * 不能作为诊断依据。界面上必须同时展示免责声明与求助路径。
 * 文献见 docs/REFERENCES.md 条目 27–29。
 */

export type ScaleId = 'phq9' | 'gad7' | 'isi'

export interface ScaleOption {
  label: string
  value: number
}

export interface ScaleBand {
  /** 分数区间（含端点） */
  min: number
  max: number
  label: string
  tone: 'ok' | 'watch' | 'warn' | 'alert'
  /** 结果解读 */
  read: string
  /** 建议做的事 */
  advice: string[]
}

export interface Scale {
  id: ScaleId
  name: string
  short: string
  intro: string
  /** 最近两周 / 两周内，统一话术 */
  window: string
  options: ScaleOption[]
  items: string[]
  /** 需要单独提醒的题号（0 基），如 PHQ-9 第 9 题 */
  criticalIndexes?: number[]
  criticalNote?: string
  bands: ScaleBand[]
  source: string
}

const FREQ_4: ScaleOption[] = [
  { label: '完全没有', value: 0 },
  { label: '有几天', value: 1 },
  { label: '一半以上时间', value: 2 },
  { label: '几乎每天', value: 3 },
]

const FREQ_5: ScaleOption[] = [
  { label: '没有', value: 0 },
  { label: '轻微', value: 1 },
  { label: '中等', value: 2 },
  { label: '严重', value: 3 },
  { label: '非常严重', value: 4 },
]

export const SCALES: Scale[] = [
  {
    id: 'phq9',
    name: 'PHQ-9 抑郁自评',
    short: '抑郁',
    intro: '九个问题，看过去两周的情绪与功能变化。它是筛查工具，不是诊断。',
    window: '过去两周，以下问题困扰你的频率',
    options: FREQ_4,
    items: [
      '做事时提不起劲或没有兴趣',
      '感到心情低落、沮丧或绝望',
      '入睡困难、睡不安稳或睡得太多',
      '感觉疲倦或没有活力',
      '食欲不振或吃太多',
      '觉得自己很糟，或觉得自己让家人失望',
      '注意力不集中，例如看东西、看视频时',
      '动作或说话缓慢到别人能察觉，或相反地烦躁、坐立不安',
      '有想伤害自己或不如死掉的念头',
    ],
    criticalIndexes: [8],
    criticalNote: '你在第 9 题上有选择——这一题只要不是「完全没有」，都值得立刻告诉一个真实的人，或拨打 12356。',
    bands: [
      {
        min: 0,
        max: 4,
        label: '无明显抑郁症状',
        tone: 'ok',
        read: '目前的情绪波动在常见范围内，更像是压力反应而不是抑郁。',
        advice: ['保持作息与运动，别把「偶尔低落」当成问题', '如果某段时间明显变差，可以再来测一次对比'],
      },
      {
        min: 5,
        max: 9,
        label: '轻度',
        tone: 'watch',
        read: '有一些抑郁相关症状，通常还能维持学习与生活，但已经在消耗你。',
        advice: ['先动作息：固定起床时间，每天出门一次', '每天安排一件小而愉快的事（行为激活）', '两周后复测，看趋势而不是单次分数'],
      },
      {
        min: 10,
        max: 14,
        label: '中度',
        tone: 'warn',
        read: '症状已经影响日常功能，靠自己硬扛的性价比开始变低。',
        advice: ['预约校心理咨询中心，做一次正式评估', '把最近两周的睡眠、食欲、注意力变化写下来带给咨询师', '告诉一位可信任的朋友你最近的状态'],
      },
      {
        min: 15,
        max: 19,
        label: '中重度',
        tone: 'alert',
        read: '这个程度通常需要专业干预（心理治疗和/或药物治疗）。',
        advice: ['尽快预约心理中心，同时考虑校医院或精神科门诊', '不要独自过夜，把这份结果告诉一个真实的人', '如果出现自伤念头，立刻拨打 12356 / 110 / 120'],
      },
      {
        min: 20,
        max: 27,
        label: '重度',
        tone: 'alert',
        read: '症状较重，请把「去看医生」当作今天最重要的任务，而不是等有空再说。',
        advice: ['今天就联系校医院精神科或当地精神卫生中心', '请一位朋友/室友陪你完成预约与就诊', '若此刻有伤害自己的冲动，拨打 120 或去最近急诊'],
      },
    ],
    source: 'Kroenke, Spitzer & Williams (2001), J Gen Intern Med',
  },
  {
    id: 'gad7',
    name: 'GAD-7 焦虑自评',
    short: '焦虑',
    intro: '七个问题，看过去两周的担忧与紧张程度。',
    window: '过去两周，以下问题困扰你的频率',
    options: FREQ_4,
    items: [
      '感到紧张、焦虑或急切',
      '无法停止或控制担忧',
      '对各种各样的事情担忧过多',
      '很难放松下来',
      '坐立不安，难以静坐',
      '容易烦恼或易怒',
      '感到害怕，好像有可怕的事会发生',
    ],
    bands: [
      {
        min: 0,
        max: 4,
        label: '无明显焦虑症状',
        tone: 'ok',
        read: '焦虑水平在常见范围内，适度的紧张其实是备考的正常燃料。',
        advice: ['保持规律运动与睡眠', '考前用慢呼吸（呼气长于吸气）稳定生理唤醒'],
      },
      {
        min: 5,
        max: 9,
        label: '轻度',
        tone: 'watch',
        read: '有一定焦虑，能应付但比较累。',
        advice: ['每天两次 5 分钟慢呼吸，记录心慌出现的场景', '减少咖啡因与熬夜，两者会放大焦虑', '把担忧写成「能控制的 / 不能控制的」两栏'],
      },
      {
        min: 10,
        max: 14,
        label: '中度',
        tone: 'warn',
        read: '焦虑已经开始影响注意力与睡眠，值得正式处理。',
        advice: ['预约心理中心，CBT 对焦虑有明确证据', '做一个从易到难的回避清单，先挑战最小的一项', '如果出现惊恐发作（濒死感、手麻），先到校医院排除躯体原因'],
      },
      {
        min: 15,
        max: 21,
        label: '重度',
        tone: 'alert',
        read: '焦虑程度较高，通常需要专业干预，可能包括药物评估。',
        advice: ['尽快预约心理中心与精神科门诊', '把这份结果与睡眠情况一起带给医生', '近期避免独自承担重大决定'],
      },
    ],
    source: 'Spitzer et al. (2006), Arch Intern Med',
  },
  {
    id: 'isi',
    name: 'ISI 失眠严重指数',
    short: '睡眠',
    intro: '七个问题，看最近两周的失眠严重程度。',
    window: '最近两周的睡眠情况',
    options: FREQ_5,
    items: [
      '入睡困难（躺下后超过 30 分钟才睡着）',
      '睡眠维持困难（夜里醒来难以再睡）',
      '早醒（比计划早很多且无法再睡）',
      '对目前睡眠模式的满意程度（0 = 非常满意，4 = 非常不满意）',
      '睡眠问题在多大程度上影响你的白天状态（疲劳、注意力、情绪）',
      '睡眠问题在多大程度上被他人察觉（影响生活质量）',
      '对目前睡眠问题的担心程度',
    ],
    bands: [
      {
        min: 0,
        max: 7,
        label: '无临床意义的失眠',
        tone: 'ok',
        read: '睡眠基本在正常范围。',
        advice: ['保持固定起床时间，比固定入睡更重要', '睡前 1 小时减少强光与短视频'],
      },
      {
        min: 8,
        max: 14,
        label: '亚临床失眠',
        tone: 'watch',
        read: '有失眠信号，但还没到需要治疗的程度，正是调整的好时机。',
        advice: ['躺下 20 分钟没睡着就起来，做无聊的事，困了再回床（刺激控制）', '白天不补觉超过 20 分钟', '下午两点后不摄入咖啡因'],
      },
      {
        min: 15,
        max: 21,
        label: '中度失眠',
        tone: 'warn',
        read: '失眠已经在影响白天功能，值得系统处理。',
        advice: ['预约心理中心了解 CBT-I（失眠认知行为治疗），它是一线方案', '连续两周记录睡眠日志：上床时间、入睡耗时、夜醒、起床时间', '不要靠喝酒助眠，会破坏后半夜睡眠结构'],
      },
      {
        min: 22,
        max: 28,
        label: '重度失眠',
        tone: 'alert',
        read: '失眠严重，且常与焦虑/抑郁互相维持，需要专业评估。',
        advice: ['尽快看医生，必要时短期用药 + 行为治疗同时进行', '同时筛查情绪问题（可做 PHQ-9 / GAD-7）', '避免自行长期服用安眠药'],
      },
    ],
    source: 'Bastien, Vallières & Morin (2001), Sleep Medicine',
  },
]

export function findScale(id: string) {
  return SCALES.find((s) => s.id === id)
}

export function bandOf(scale: Scale, score: number): ScaleBand {
  return scale.bands.find((b) => score >= b.min && score <= b.max) ?? scale.bands[scale.bands.length - 1]
}

/** 逐题计分 + 关键题标记 */
export function scoreScale(scale: Scale, answers: (number | null)[]) {
  const score = answers.reduce((acc: number, v) => acc + (v ?? 0), 0)
  const missing = answers.filter((v) => v === null).length
  const criticalHits = (scale.criticalIndexes ?? []).filter((i) => (answers[i] ?? 0) > 0)
  return { score, missing, criticalHits, band: bandOf(scale, score) }
}
