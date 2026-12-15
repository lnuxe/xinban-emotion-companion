import type { ChatMessage, Session } from './types'
import { EMOTIONS } from '@/data/emotions'

/** 导出为可读的 Markdown：方便贴进日记、交给咨询师或自己复盘 */
export function toMarkdown(session: Session, messages: ChatMessage[]) {
  const head = [
    '# ' + session.title,
    '',
    '- 导出时间：' + new Date().toLocaleString('zh-CN'),
    '- 消息数：' + messages.length,
    '- 说明：心伴是情绪陪伴工具，不是医疗记录，不能用于诊断。',
    '',
    '---',
    '',
  ]
  const body = messages.map((m) => {
    if (m.role === 'user') {
      const tag = m.emotion ? '（情绪：' + EMOTIONS[m.emotion].emoji + ' ' + m.emotion + '）' : ''
      return '### 我 ' + tag + '\n\n' + m.content + '\n'
    }
    const flags = [
      m.mode === 'crisis' ? '安全分支' : '',
      m.mode === 'demo' ? '本地演示' : '',
      m.source ? '参考：' + m.source : '',
    ].filter(Boolean)
    return '### 心伴' + (flags.length ? '（' + flags.join(' · ') + '）' : '') + '\n\n' + m.content + '\n'
  })
  return [head.join('\n'), body.join('\n---\n\n')].join('\n')
}

export function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.replace(/[\\/:*?"<>|]/g, '_') + '.md'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
