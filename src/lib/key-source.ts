import type { AppSettings } from './types'
import { isProxyEndpoint } from './providers'

/**
 * 密钥来源三态。
 * ------------------------------------------------------------
 * 这是 AGENTS.md §1 红线 4「密钥不出本机」在界面上的自我说明：用户必须能一眼看出
 * 现在到底是「自己本机持钥」「代理持钥」还是「压根没配」——三种情况出错时的
 * 修复动作完全不同（见 README「密钥放在哪：三种模式」）。
 */
export type KeySourceKind = 'none' | 'local' | 'proxy'

export interface KeySource {
  kind: KeySourceKind
  /** 一句话说明密钥从哪来 */
  label: string
  /** 本机持钥时的掩码；本机不持钥为 null */
  masked: string | null
  /** 追加说明（会话级密钥、BYOK 透传），没有则为 null */
  note: string | null
}

export type KeySourceInput = Pick<AppSettings, 'apiKey' | 'baseUrl' | 'sessionOnlyKey'>

/** 圆点位数固定：密钥长度本身也是线索，不按真实长度铺点 */
const MASK_DOTS = '••••••'
const MASK_ALL = '••••••••'

/**
 * 前 4 后 4 足够用户核对「是不是我刚贴的那一个」，又不足以让旁观的截图者复用。
 * 长度 ≤ 8 时前 4 后 4 会露馅，直接全掩码。
 */
export function maskKey(raw: string): string | null {
  const key = raw.trim()
  if (!key) return null
  if (key.length > 8) return key.slice(0, 4) + MASK_DOTS + key.slice(-4)
  return MASK_ALL
}

export function resolveKeySource({ apiKey, baseUrl, sessionOnlyKey }: KeySourceInput): KeySource {
  const key = apiKey.trim()
  const base = baseUrl.trim()
  const proxy = Boolean(base) && isProxyEndpoint(base)

  // 有密钥时来源一律算「本机」：地址即使是代理，密钥也是浏览器直传过去的（BYOK 透传），
  // 代理只是中转，并不替用户保管。
  if (key) {
    const notes: string[] = []
    if (sessionOnlyKey) notes.push('仅本标签页有效，关掉即失效')
    if (proxy) notes.push('密钥由本机直传该代理')
    return {
      kind: 'local',
      label: '本机浏览器（localStorage / sessionStorage）',
      masked: maskKey(key),
      note: notes.length > 0 ? notes.join('。') : null,
    }
  }

  if (proxy) {
    return {
      kind: 'proxy',
      label: '代理侧 UPSTREAM_KEY（本机不持有密钥）',
      masked: null,
      note: null,
    }
  }

  return {
    kind: 'none',
    label: '未配置，当前为本地演示',
    masked: null,
    note: null,
  }
}
