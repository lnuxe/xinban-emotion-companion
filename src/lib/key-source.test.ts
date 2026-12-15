import { describe, expect, it } from 'vitest'
import { maskKey, resolveKeySource } from './key-source'

/**
 * 四种状态的期望值来自 README「密钥放在哪：三种模式」：
 * 用户看到的文案要和那张表一一对应，否则「代理拿不到 Key」的自查顺序会失效。
 */
const at = (apiKey: string, baseUrl: string, sessionOnlyKey = false) => ({ apiKey, baseUrl, sessionOnlyKey })

const SILICONFLOW = 'https://api.siliconflow.cn/v1'
const WORKER = 'https://xinban-proxy.demo.workers.dev/siliconflow/v1'

describe('resolveKeySource · none', () => {
  it('没填地址也没填密钥 → 本地演示', () => {
    const r = resolveKeySource(at('', ''))
    expect(r.kind).toBe('none')
    expect(r.label).toBe('未配置，当前为本地演示')
    expect(r.masked).toBeNull()
  })

  it('填了厂商地址但没填密钥 → 仍然是未配置（不是 proxy）', () => {
    const r = resolveKeySource(at('', SILICONFLOW))
    expect(r.kind).toBe('none')
    expect(r.label).toBe('未配置，当前为本地演示')
  })
})

describe('resolveKeySource · local', () => {
  it('长密钥保留前 4 后 4', () => {
    const r = resolveKeySource(at('c882abcdEF0D7W', SILICONFLOW))
    expect(r.kind).toBe('local')
    expect(r.label).toBe('本机浏览器（localStorage / sessionStorage）')
    expect(r.masked).toBe('c882••••••0D7W')
  })

  it('短密钥（≤ 8 位）全掩码', () => {
    const r = resolveKeySource(at('sk-abc', SILICONFLOW))
    expect(r.kind).toBe('local')
    expect(r.masked).toBe('••••••••')
    expect(r.masked).not.toContain('abc')
  })

  it('会话级密钥追加「关掉即失效」提示', () => {
    const r = resolveKeySource(at('c882abcdEF0D7W', SILICONFLOW, true))
    expect(r.kind).toBe('local')
    expect(r.note).toContain('仅本标签页有效，关掉即失效')
  })

  it('代理地址 + 密钥 → 仍算本机持钥（BYOK 透传），并说明是直传代理', () => {
    const r = resolveKeySource(at('c882abcdEF0D7W', WORKER))
    expect(r.kind).toBe('local')
    expect(r.masked).toBe('c882••••••0D7W')
    expect(r.note).toContain('直传')
  })
})

describe('resolveKeySource · proxy', () => {
  it('代理地址 + 空密钥 → 密钥只在代理侧', () => {
    const r = resolveKeySource(at('', WORKER))
    expect(r.kind).toBe('proxy')
    expect(r.label).toBe('代理侧 UPSTREAM_KEY（本机不持有密钥）')
    expect(r.masked).toBeNull()
  })

  it('本机代理（localhost）同样识别为 proxy', () => {
    expect(resolveKeySource(at('', 'http://localhost:8787/v1')).kind).toBe('proxy')
  })
})

describe('maskKey', () => {
  it('空值返回 null', () => {
    expect(maskKey('')).toBeNull()
    expect(maskKey('   ')).toBeNull()
  })

  it('8 位与 9 位是分界点', () => {
    expect(maskKey('12345678')).toBe('••••••••')
    expect(maskKey('123456789')).toBe('1234••••••6789')
  })
})
