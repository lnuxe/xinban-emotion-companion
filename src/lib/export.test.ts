import { describe, expect, it } from 'vitest'
import { toMarkdown } from './export'
import type { ChatMessage, Session } from './types'

const session: Session = {
  id: 's1',
  title: '测试对话',
  createdAt: 0,
  updatedAt: 0,
  messageCount: 2,
}

const messages: ChatMessage[] = [
  { id: 'm1', sessionId: 's1', role: 'user', content: '最近考试好多', createdAt: 1, emotion: '焦虑' },
  {
    id: 'm2',
    sessionId: 's1',
    role: 'assistant',
    content: '任务堆在一起的时候…',
    createdAt: 2,
    mode: 'demo',
    source: '学业压力',
    emotion: '焦虑',
  },
]

describe('toMarkdown', () => {
  it('包含标题、免责声明与双方消息', () => {
    const md = toMarkdown(session, messages)
    expect(md).toContain('# 测试对话')
    expect(md).toContain('不能用于诊断')
    expect(md).toContain('### 我')
    expect(md).toContain('### 心伴')
    expect(md).toContain('焦虑')
  })

  it('标注演示态与参考来源，避免把语料当成模型输出', () => {
    const md = toMarkdown(session, messages)
    expect(md).toContain('本地演示')
    expect(md).toContain('参考：学业压力')
  })
})
