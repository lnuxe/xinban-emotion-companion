export type Role = 'system' | 'user' | 'assistant'

export interface ChatMessage {
  id: string
  sessionId: string
  role: Role
  content: string
  createdAt: number
  /** 本地情绪识别结果 */
  emotion?: EmotionKey
  /** 生成来源：real = 真实模型，demo = 本地演示引擎，crisis = 危机分支 */
  mode?: 'real' | 'demo' | 'crisis'
  /** 参考的知识条目（对应原项目 source 字段） */
  source?: string
  /** 是否被用户中止 */
  aborted?: boolean
  /** 错误信息（用于失败占位气泡） */
  error?: string
}

export type EmotionKey =
  | '焦虑'
  | '低落'
  | '愤怒'
  | '孤独'
  | '疲惫'
  | '迷茫'
  | '委屈'
  | '平静'
  | '愉悦'

export interface EmotionMeta {
  key: EmotionKey
  /** 图标 key，见 src/components/ui/icon.tsx 的 ICONS */
  icon: string
  /** 0-100 的“负荷”刻度，用于趋势图 */
  load: number
  className: string
}

export interface Session {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  messageCount: number
  /** 最近一次命中的情绪 */
  lastEmotion?: EmotionKey
}

export interface AppSettings {
  providerId: string
  baseUrl: string
  model: string
  apiKey: string
  temperature: number
  stream: boolean
  /** 只存在本次会话（关掉浏览器即失效） */
  sessionOnlyKey: boolean
  theme: 'light' | 'dark' | 'system'
  /** 危机识别策略：strict = 关键词 + 语义双保险；relaxed = 仅高置信度触发 */
  safetyMode: 'strict' | 'relaxed'
  demoFallback: boolean
  /** 呼吸练习提示音开关；系统要求减少动效时默认为关，用户手动打开后照常发声 */
  breathSound: boolean
}
