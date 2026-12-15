import { create } from 'zustand'
import type { AppSettings, ChatMessage, EmotionKey, Session } from './types'
import { clearEverything, db, deleteSessionCascade, listMessages, listSessions, saveMessage } from './db'
import { assessRisk, crisisReply, detectEmotion } from './safety'
import { matchTopic } from '@/data/topics'
import { buildSystemPrompt } from './prompt'
import { demoReply } from './demo'
import { LLMError, streamChat, type ChatTurn } from './llm'
import { isProxyEndpoint } from './providers'
import { uid } from './utils'
import { prefersReducedMotion } from './breath-audio'

const SETTINGS_KEY = 'xinban.settings.v2'
const SECRET_KEY = 'xinban.secret.v2'

export const DEFAULT_SETTINGS: AppSettings = {
  providerId: 'siliconflow',
  baseUrl: 'https://api.siliconflow.cn/v1',
  model: 'Qwen/Qwen3-8B',
  apiKey: '',
  temperature: 0.8,
  stream: true,
  sessionOnlyKey: false,
  theme: 'system',
  safetyMode: 'strict',
  demoFallback: true,
  // 提示音的默认值跟着系统的「减少动效」偏好走：偏好是默认值，不是禁令，
  // 用户仍可在呼吸对话框里手动打开（loadSettings 会用这里的默认值补齐旧存档）
  breathSound: !prefersReducedMotion(),
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    const secret = sessionStorage.getItem(SECRET_KEY) || localStorage.getItem(SECRET_KEY) || ''
    if (!raw) return { ...DEFAULT_SETTINGS, apiKey: secret }
    const parsed = JSON.parse(raw) as Partial<AppSettings>
    return { ...DEFAULT_SETTINGS, ...parsed, apiKey: secret }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function persistSettings(s: AppSettings) {
  const { apiKey, ...rest } = s
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(rest))
  if (s.apiKey) {
    if (s.sessionOnlyKey) {
      sessionStorage.setItem(SECRET_KEY, apiKey)
      localStorage.removeItem(SECRET_KEY)
    } else {
      localStorage.setItem(SECRET_KEY, apiKey)
      sessionStorage.removeItem(SECRET_KEY)
    }
  } else {
    localStorage.removeItem(SECRET_KEY)
    sessionStorage.removeItem(SECRET_KEY)
  }
}

export type View = 'chat' | 'concerns' | 'assess' | 'tools' | 'help'

interface AppState {
  ready: boolean
  view: View
  setView: (v: View) => void
  settings: AppSettings
  sessions: Session[]
  messages: ChatMessage[]
  currentId: string | null
  streaming: boolean
  statusText: string
  error: string | null
  settingsOpen: boolean
  resourcesOpen: boolean
  sidebarOpen: boolean
  breathingOpen: boolean
  toast: { id: string; text: string; tone: 'ok' | 'warn' | 'error' } | null

  hydrate: () => Promise<void>
  setSettings: (patch: Partial<AppSettings>) => void
  setUi: (patch: Partial<Pick<AppState, 'settingsOpen' | 'resourcesOpen' | 'sidebarOpen' | 'breathingOpen'>>) => void
  notify: (text: string, tone?: 'ok' | 'warn' | 'error') => void
  newSession: () => Promise<void>
  selectSession: (id: string) => Promise<void>
  removeSession: (id: string) => Promise<void>
  renameSession: (id: string, title: string) => Promise<void>
  resetAll: () => Promise<void>
  send: (text: string) => Promise<void>
  regenerate: () => Promise<void>
  stop: () => void
}

let abortRef: AbortController | null = null
let stopFlag = false

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function titleFrom(text: string) {
  const t = text.replace(/\s+/g, ' ').trim()
  return t.length > 20 ? t.slice(0, 20) + '…' : t || '新的对话'
}

export const useApp = create<AppState>((set, get) => ({
  ready: false,
  view: 'chat',
  setView: (v) => set({ view: v, sidebarOpen: false }),
  settings: DEFAULT_SETTINGS,
  sessions: [],
  messages: [],
  currentId: null,
  streaming: false,
  statusText: '',
  error: null,
  settingsOpen: false,
  resourcesOpen: false,
  sidebarOpen: false,
  breathingOpen: false,
  toast: null,

  hydrate: async () => {
    const settings = loadSettings()
    set({ settings })
    let sessions = await listSessions()
    if (!sessions.length) {
      const s: Session = {
        id: uid('s'),
        title: '第一次见面',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messageCount: 0,
      }
      await db.sessions.put(s)
      sessions = [s]
    }
    const current = sessions[0]
    const messages = await listMessages(current.id)
    set({ sessions, currentId: current.id, messages, ready: true })
  },

  setSettings: (patch) => {
    const next = { ...get().settings, ...patch }
    persistSettings(next)
    set({ settings: next })
  },

  setUi: (patch) => set(patch),

  notify: (text, tone = 'ok') => {
    const id = uid('t')
    set({ toast: { id, text, tone } })
    setTimeout(() => {
      if (get().toast?.id === id) set({ toast: null })
    }, 2600)
  },

  newSession: async () => {
    const s: Session = {
      id: uid('s'),
      title: '新的对话',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
    }
    await db.sessions.put(s)
    set((st) => ({ sessions: [s, ...st.sessions], currentId: s.id, messages: [], sidebarOpen: false }))
  },

  selectSession: async (id) => {
    const messages = await listMessages(id)
    set({ currentId: id, messages, sidebarOpen: false })
  },

  removeSession: async (id) => {
    await deleteSessionCascade(id)
    const rest = get().sessions.filter((s) => s.id !== id)
    if (!rest.length) {
      await get().newSession()
      return
    }
    set({ sessions: rest })
    if (get().currentId === id) await get().selectSession(rest[0].id)
  },

  renameSession: async (id, title) => {
    const s = get().sessions.find((x) => x.id === id)
    if (!s) return
    const next = { ...s, title: title.trim() || s.title }
    await db.sessions.put(next)
    set((st) => ({ sessions: st.sessions.map((x) => (x.id === id ? next : x)) }))
  },

  resetAll: async () => {
    await clearEverything()
    set({ sessions: [], messages: [], currentId: null })
    await get().newSession()
  },

  stop: () => {
    stopFlag = true
    abortRef?.abort()
    set({ streaming: false, statusText: '' })
  },

  send: async (text) => {
    const content = text.trim()
    if (!content || get().streaming) return

    let sessionId = get().currentId
    if (!sessionId) {
      await get().newSession()
      sessionId = get().currentId!
    }

    const settings = get().settings
    const verdict = assessRisk(content, settings.safetyMode)
    // 情绪标注：关键词置信度不足时用主题语料兜底；识别到风险信号时不再标“平静”
    const local = detectEmotion(content)
    const topic = matchTopic(content).entry
    const emotion: EmotionKey =
      verdict.level !== 'none'
        ? '低落'
        : local.confidence < 0.8 && topic
          ? (topic.emotion as EmotionKey)
          : local.key

    const userMsg: ChatMessage = {
      id: uid('m'),
      sessionId,
      role: 'user',
      content,
      createdAt: Date.now(),
      emotion,
    }
    await saveMessage(userMsg)

    const sessions = get().sessions
    const cur = sessions.find((s) => s.id === sessionId)
    const updatedSession: Session = {
      id: sessionId,
      title: cur && cur.messageCount > 0 ? cur.title : titleFrom(content),
      createdAt: cur?.createdAt ?? Date.now(),
      updatedAt: Date.now(),
      messageCount: (cur?.messageCount ?? 0) + 1,
      lastEmotion: emotion,
    }
    await db.sessions.put(updatedSession)

    set((st) => ({
      messages: [...st.messages, userMsg],
      sessions: st.sessions.map((s) => (s.id === sessionId ? updatedSession : s)),
    }))

    // 1) 危机分支：确定性回复，不经过模型
    if (verdict.forced) {
      const reply = crisisReply(verdict.level)
      const msg: ChatMessage = {
        id: uid('m'),
        sessionId,
        role: 'assistant',
        content: reply,
        createdAt: Date.now(),
        mode: 'crisis',
        emotion,
      }
      await saveMessage(msg)
      set((st) => ({ messages: [...st.messages, msg] }))
      return
    }

    // 2) 没有可用凭据 → 演示引擎
    // 注意：这里刻意不要求 apiKey。自建代理可以持有服务端密钥，浏览器端留空才是正确用法
    // （见 src/lib/llm.ts 的 authHeaders 注释）。
    // 但「默认填好了厂商地址、用户还没填 Key」这种情况请求必然 401：既白等一轮，
    // 还会在控制台留下一条红色报错，看起来像站点坏了。所以只有地址是代理时才允许空 Key 直发。
    const useDemo = !settings.baseUrl || (!settings.apiKey.trim() && !isProxyEndpoint(settings.baseUrl))
    if (useDemo) {
      await runDemo(sessionId, content, emotion, set, get)
      return
    }

    // 3) 真实模型：流式
    await runModel(sessionId, content, emotion, verdict.level, set, get)
  },

  regenerate: async () => {
    const { messages, currentId } = get()
    if (!currentId || get().streaming) return
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')
    if (!lastUser) return
    const tail = [...messages]
    while (tail.length && tail[tail.length - 1].role === 'assistant') {
      const removed = tail.pop()!
      await db.messages.delete(removed.id)
    }
    set({ messages: tail })
    await get().send(lastUser.content)
  },
}))

async function runDemo(
  sessionId: string,
  userText: string,
  emotion: EmotionKey,
  set: (fn: (s: AppState) => Partial<AppState>) => void,
  get: () => AppState,
) {
  const { content, source } = demoReply(userText, emotion)
  const msg: ChatMessage = {
    id: uid('m'),
    sessionId,
    role: 'assistant',
    content: '',
    createdAt: Date.now(),
    mode: 'demo',
    emotion,
    source,
  }
  set((s) => ({ messages: [...s.messages, msg], streaming: true, statusText: '本地演示引擎' }))
  stopFlag = false
  let i = 0
  while (i < content.length) {
    if (stopFlag) break
    i = Math.min(content.length, i + 3)
    const partial = content.slice(0, i)
    set((s) => ({ messages: s.messages.map((m) => (m.id === msg.id ? { ...m, content: partial } : m)) }))
    await sleep(16)
  }
  stopFlag = false
  const final = { ...msg, content, aborted: i < content.length }
  await saveMessage(final)
  set((s) => ({
    streaming: false,
    statusText: '',
    messages: s.messages.map((m) => (m.id === msg.id ? final : m)),
    sessions: s.sessions.map((x) => (x.id === sessionId ? { ...x, updatedAt: Date.now(), lastEmotion: emotion } : x)),
  }))
  void get
}

async function runModel(
  sessionId: string,
  userText: string,
  emotion: EmotionKey,
  riskLevel: string,
  set: (fn: (s: AppState) => Partial<AppState>) => void,
  get: () => AppState,
) {
  const settings = get().settings
  const history = get()
    .messages.filter((m) => m.sessionId === sessionId && !m.error)
    .slice(-14)
    .map<ChatTurn>((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }))

  const turns: ChatTurn[] = [
    { role: 'system', content: buildSystemPrompt({ riskLevel }) },
    ...history,
  ]

  const msg: ChatMessage = {
    id: uid('m'),
    sessionId,
    role: 'assistant',
    content: '',
    createdAt: Date.now(),
    mode: 'real',
    emotion,
  }
  set((s) => ({ messages: [...s.messages, msg], streaming: true, statusText: settings.model }))

  abortRef = new AbortController()
  stopFlag = false
  let buffer = ''
  let lastPaint = 0
  try {
    await streamChat({
      settings,
      messages: turns,
      signal: abortRef.signal,
      onDelta: (chunk) => {
        buffer += chunk
        const now = performance.now()
        if (now - lastPaint > 40 || buffer.length < 24) {
          lastPaint = now
          const snapshot = buffer
          set((s) => ({ messages: s.messages.map((m) => (m.id === msg.id ? { ...m, content: snapshot } : m)) }))
        }
      },
    })
    const final: ChatMessage = { ...msg, content: buffer, aborted: stopFlag }
    await saveMessage(final)
    set((s) => ({
      streaming: false,
      statusText: '',
      messages: s.messages.map((m) => (m.id === msg.id ? final : m)),
      sessions: s.sessions.map((x) =>
        x.id === sessionId ? { ...x, updatedAt: Date.now(), lastEmotion: final.emotion } : x,
      ),
    }))
  } catch (e) {
    const err = e as Error
    if (err.name === 'AbortError') {
      const final: ChatMessage = { ...msg, content: buffer, aborted: true }
      await saveMessage(final)
      set((s) => ({
        streaming: false,
        statusText: '',
        messages: s.messages.map((m) => (m.id === msg.id ? final : m)),
      }))
      return
    }
    const llmErr = e instanceof LLMError ? e : null
    const fallback = get().settings.demoFallback
    if (fallback) {
      const demo = demoReply(userText, emotion)
      const final: ChatMessage = {
        ...msg,
        content:
          demo.content.replace(
            /（本地演示模式.*?）/s,
            '（模型调用失败，已切到本地演示：' +
              (llmErr?.message ?? err.message) +
              (llmErr?.hint ? '\n\n怎么办：' + llmErr.hint : '') +
              '）',
          ),
        mode: 'demo',
        source: demo.source,
        error: llmErr?.message,
      }
      await saveMessage(final)
      set((s) => ({
        streaming: false,
        statusText: '',
        messages: s.messages.map((m) => (m.id === msg.id ? final : m)),
      }))
      get().notify(llmErr?.message ?? '模型调用失败，已切到演示模式', 'warn')
      return
    }
    const final: ChatMessage = {
      ...msg,
      content: '刚才没能连上模型：' + (llmErr?.message ?? err.message),
      error: llmErr?.message ?? err.message,
    }
    await saveMessage(final)
    set((s) => ({
      streaming: false,
      statusText: '',
      messages: s.messages.map((m) => (m.id === msg.id ? final : m)),
    }))
  } finally {
    abortRef = null
  }
}
