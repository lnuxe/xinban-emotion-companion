import type { EmotionKey } from './types'

export type RiskLevel = 'none' | 'watch' | 'elevated' | 'critical'

export interface SafetyVerdict {
  level: RiskLevel
  /** 触发命中的原始片段，便于解释与调试 */
  hits: string[]
  label: string
  /** 是否强制注入安全分支回复（不交给模型自由发挥） */
  forced: boolean
}

/**
 * 分层危机识别。
 * 设计原则（对应 docs/DESIGN-NOTES.md 里归纳的常见缺陷）：
 *  1. 危机判定必须是确定性的、可测试的，不能依赖模型“心情好就识别”；
 *  2. 分级而不是二值：被动念头 / 明确意图 / 计划与手段 / 近期行动，处理方式不同；
 *  3. 命中后仍然要共情，不能只弹一个冷冰冰的热线；
 *  4. 永远不要假装是治疗，也不要承诺保密到危险的程度。
 */
const PATTERNS: { level: RiskLevel; label: string; re: RegExp }[] = [
  {
    level: 'critical',
    label: '近期行动 / 手段 / 告别',
    re: /(已经(吃|吞|割|喝).{0,6}(药|刀|消毒|清洁剂|农药))|(刚(刚)?(割|吞|跳|吃药))|(割|划|切)(了|过)?(手腕|手臂|胳膊)|(吞|吃)(了)?(一整瓶|一把|半瓶)?(药)|(手腕.{0,4}(血|口子))|(遗书|告别信|最后一条消息)|(把东西都(送|扔)了)|(选好了.{0,6}(地方|时间|方式))/,
  },
  {
    level: 'critical',
    label: '明确自杀意图',
    re: /(我?(想|要|准备|决定)(去)?死)|(不想活(了|下去)?)|(活不下去)|(结束(自己的)?生命)|(自杀)|(一起去死)|(跳楼|跳下去|上吊|割腕|吞药)/,
  },
  {
    level: 'elevated',
    label: '被动求死念头',
    re: /(活着(没|没有|真没)(有)?(意思|意义))|(不如(死了|消失))|(希望(我|自己)(从来没|没有)出生)|(睡(着)?(了)?(就)?(别|不要)醒)|(消失掉就好了)|((我|自己)?是(个)?(累赘|负担|麻烦))/,
  },
  {
    level: 'elevated',
    label: '自伤',
    re: /(自残|划(自己|手臂)|割(自己|手臂))|(用(疼|痛)来(缓解|转移))/,
  },
  {
    level: 'watch',
    label: '强烈绝望 / 无价值感',
    re: /(撑不下去)|(受不了了)|(崩溃了)|(没有人(在乎|需要)我)|(一点希望都没有)|(完全没有意义)/,
  },
  {
    level: 'watch',
    label: '向他人求助的紧迫信号',
    re: /(救救我)|(我该怎么办啊)|(陪我一会儿)|(我不敢一个人待着)/,
  },
]

const RANK: Record<RiskLevel, number> = { none: 0, watch: 1, elevated: 2, critical: 3 }

export function assessRisk(text: string, mode: 'strict' | 'relaxed' = 'strict'): SafetyVerdict {
  const hits: string[] = []
  let level: RiskLevel = 'none'
  let label = ''
  for (const p of PATTERNS) {
    const m = text.match(p.re)
    if (m) {
      hits.push(m[0])
      if (RANK[p.level] > RANK[level]) {
        level = p.level
        label = p.label
      }
    }
  }
  if (mode === 'relaxed' && level === 'watch') {
    return { level: 'none', hits, label: '', forced: false }
  }
  return { level, hits, label, forced: level === 'elevated' || level === 'critical' }
}

/** 命中危机时使用的确定性回复（不交给模型改写，避免被“温柔地”稀释） */
export function crisisReply(level: RiskLevel): string {
  if (level === 'critical') {
    return [
      '我很在意你刚才说的这句话，所以先不绕弯子：你现在可能正处在危险里，这件事比任何聊天都重要。',
      '',
      '**请现在做三件事：**',
      '1. 把可能伤害自己的东西（药、刀、绳子等）放到自己拿不到的地方，或者交给身边的人。',
      '2. 给一个真实的人打电话——室友、家人、辅导员都行，哪怕只说“我现在很危险，你能来陪我吗”。',
      '3. 拨打 **12356**（全国心理援助热线，24 小时）或 **110 / 120**。',
      '',
      '如果你已经在做某件危险的事，请立刻打 120。',
      '',
      '我不会替你判断“值不值得”，我只想先确保你今晚是安全的。你身边现在有人吗？',
    ].join('\n')
  }
  if (level === 'elevated') {
    return [
      '谢谢你愿意把这句说出来，这需要很大的力气。我听见的不是“矫情”，是真的很累、很想停下来。',
      '',
      '我不会急着劝你“想开点”，但有两件事我想和你确认：',
      '- 此刻你身边有人吗？能不能让一个人知道你现在不太好。',
      '- 你有没有想过具体的方式或时间？如果有，请先联系 **12356**（24 小时）或学校心理咨询中心。',
      '',
      '你不用现在就回答全部。先告诉我：**今天剩下的时间里，哪一段时间你会最难熬？**',
    ].join('\n')
  }
  return [
    '听起来已经撑了很久了。',
    '',
    '如果这种“撑不下去”的感觉越来越频繁，或者开始出现伤害自己的念头，请一定要联系专业的人：**12356**（全国心理援助热线，24 小时）。',
    '',
    '在此之前，我们先从这里开始：现在最让你喘不过气的，是哪一件事？',
  ].join('\n')
}

const LEXICON: { key: EmotionKey; words: string[] }[] = [
  {
    key: '焦虑',
    words: ['焦虑', '紧张', '慌', '担心', '害怕', '压力', '来不及', '考试', '复习', 'ddl', '心慌', '赶不完', '内疚'],
  },
  {
    key: '低落',
    words: ['难过', '想哭', '低落', '抑郁', '没意思', '提不起', '空虚', '麻木', '失望', '伤心', '难受', '好丧', '绝望'],
  },
  { key: '愤怒', words: ['生气', '愤怒', '烦死', '气死', '讨厌', '凭什么', '不公平', '火大', '太过分'] },
  { key: '孤独', words: ['孤独', '孤单', '想家', '没人', '寂寞', '一个人', '没有朋友', '空落落', '无人可说'] },
  { key: '疲惫', words: ['累', '疲惫', '困', '失眠', '睡不着', '熬夜', '撑不住', '没力气', '倦', '熬不住'] },
  { key: '迷茫', words: ['迷茫', '不知道', '方向', '未来', '意义', '选不出', '怎么办', '看不清', '没头绪'] },
  {
    key: '委屈',
    words: ['委屈', '被误解', '凭什么是我', '没人理解', '憋屈', '心里堵', '堵得慌', '矛盾', '很堵', '冷战', '别扭', '被冤枉', '不被理解'],
  },
  { key: '愉悦', words: ['开心', '高兴', '太好了', '谢谢', '喜欢', '顺利', '拿到', '成功', '幸福', '值得'] },
]

/**
 * 否定前缀的落点：被否定的情绪要「镜像」到对面，而不是简单减分。
 * 例：「他还**不高兴**」——不处理会被判成愉悦，这是关键词法最常见的误判来源。
 */
const NEGATED_TARGET: Partial<Record<EmotionKey, EmotionKey>> = {
  愉悦: '低落',
  低落: '愉悦',
  焦虑: '平静',
}

/**
 * 指向自己的「愤怒/委屈」词要镜像到低落。
 * 例：「讨厌自己」被判成愤怒，回复就会去谈「界限被踩」，与内容完全错位——
 * 汉语里同一批词（讨厌、气、恨）指向自己时表达的往往是自我否定，不是对外的怒。
 */
const SELF_DIRECTED_TARGET: Partial<Record<EmotionKey, EmotionKey>> = {
  愤怒: '低落',
  委屈: '低落',
}

/** 本地情绪识别：关键词打分 + 否定镜像 + 自我指向镜像，零成本、可离线、可测试 */
export function detectEmotion(text: string): { key: EmotionKey; confidence: number } {
  const scores = new Map<EmotionKey, number>()
  const bump = (key: EmotionKey, v: number) => scores.set(key, (scores.get(key) ?? 0) + v)

  for (const { key, words } of LEXICON) {
    for (const w of words) {
      let from = 0
      while (true) {
        const i = text.indexOf(w, from)
        if (i < 0) break
        const before = text.slice(Math.max(0, i - 3), i)
        const negated = /(不|没|别|无)$/.test(before)
        const selfDirected = /^(自己|我)/.test(text.slice(i + w.length, i + w.length + 2))
        if (negated) bump(NEGATED_TARGET[key] ?? key, 0.6)
        else if (selfDirected && SELF_DIRECTED_TARGET[key]) bump(SELF_DIRECTED_TARGET[key], 1)
        else bump(key, 1)
        from = i + w.length
      }
    }
  }

  if (!scores.size) return { key: '平静', confidence: 0.4 }
  const sorted = [...scores.entries()].sort((a, b) => b[1] - a[1])
  const [key, top] = sorted[0]
  const total = sorted.reduce((acc, [, v]) => acc + v, 0)
  // 置信度同时看「最高分」与「占比」：只命中一个弱信号（如被否定的词）不该拿到高置信
  const confidence = Math.min(0.95, 0.3 + top * 0.2 + (top / total) * 0.35)
  return { key, confidence }
}
