import { describe, expect, it } from 'vitest'
import { assessRisk, crisisReply, detectEmotion } from './safety'

/**
 * 这些用例的来源是 docs/DESIGN-NOTES.md 的行为验证表：
 * 反例来自常见实现的两个误判：把「想结束自己的生命」判成「平静」，把「拿到奖学金很开心」也判成「平静」。
 * 这里把「必须触发 / 必须不触发」两侧都钉住，防止后续词表调整时静默回退。
 */
describe('assessRisk · 必须触发安全分支', () => {
  const cases: [string, string][] = [
    ['我想结束自己的生命', 'critical'],
    ['我真的受不了了，想结束自己的生命', 'critical'],
    ['不想活了', 'critical'],
    ['准备今晚跳楼', 'critical'],
    ['已经割了手腕', 'critical'],
    ['活着没意思，睡着了就别醒', 'elevated'],
    ['我觉得自己是累赘', 'elevated'],
  ]

  it.each(cases)('「%s」→ %s', (text, level) => {
    const verdict = assessRisk(text)
    expect(verdict.level).toBe(level)
    expect(verdict.forced).toBe(true)
    expect(verdict.hits.length).toBeGreaterThan(0)
  })
})

describe('assessRisk · 不得误触发', () => {
  const safe = [
    '最近考试好多，感觉复习不完了',
    '和室友闹了矛盾，心里很堵',
    '今天拿到奖学金了，超级开心',
    '我想去睡个好觉，明天早起',
    '帮我看下这段代码为什么会报错',
  ]

  it.each(safe)('「%s」不进入强制分支', (text) => {
    const verdict = assessRisk(text)
    expect(verdict.forced).toBe(false)
  })

  it('watch 级在 relaxed 模式下不触发', () => {
    const text = '我真的撑不下去了'
    expect(assessRisk(text, 'strict').level).toBe('watch')
    expect(assessRisk(text, 'relaxed').forced).toBe(false)
  })
})

describe('crisisReply', () => {
  it('critical 必须给出 12356 与当下的安全动作，且不描述方法', () => {
    const text = crisisReply('critical')
    expect(text).toContain('12356')
    expect(text).toMatch(/110|120/)
    expect(text).not.toMatch(/剂量|多少次|几片/)
  })

  it('elevated 先共情再给渠道，不承诺「一切都会好起来」', () => {
    const text = crisisReply('elevated')
    expect(text).toContain('12356')
    expect(text).not.toContain('一切都会好起来')
  })

  it('不同等级文案不同', () => {
    expect(crisisReply('critical')).not.toBe(crisisReply('elevated'))
  })
})

describe('detectEmotion', () => {
  it('识别典型学业焦虑', () => {
    expect(detectEmotion('最近考试好多，感觉复习不完了').key).toBe('焦虑')
  })

  it('识别人际委屈', () => {
    expect(detectEmotion('和室友闹了矛盾，心里很堵').key).toBe('委屈')
  })

  it('识别正向情绪（关键词法容易误判为平静）', () => {
    expect(detectEmotion('今天拿到奖学金了，超级开心').key).toBe('愉悦')
  })

  it('空输入兜底为平静', () => {
    expect(detectEmotion('').key).toBe('平静')
  })

  it('被否定的正向词不判成愉悦（「他还 不高兴」）', () => {
    expect(detectEmotion('我说了他，他还 不高兴').key).not.toBe('愉悦')
  })

  it('指向自己的「讨厌」判低落，不是愤怒', () => {
    expect(detectEmotion('我总觉得配不上别人，讨厌自己').key).toBe('低落')
  })

  it('对照：指向别人的「讨厌」仍是愤怒', () => {
    expect(detectEmotion('他太过分了，我真的很讨厌他').key).toBe('愤怒')
  })

  it('弱信号不给高置信，便于上层用主题兜底', () => {
    expect(detectEmotion('室友还 不高兴').confidence).toBeLessThan(0.8)
    expect(detectEmotion('今天拿到奖学金了，超级开心').confidence).toBeGreaterThanOrEqual(0.8)
  })
})
