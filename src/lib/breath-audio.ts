/**
 * 4-7-8 呼吸提示音：Web Audio API 实时合成，不放任何音频文件、不加依赖。
 *
 * 声音设计原则（克制）：每个阶段只给一个提示音，不做循环背景音。
 * 呼吸练习的目的是把注意力放回呼吸本身，提示音只是「换阶段的路标」；
 * 一旦变成持续声景，就会从背景变成注意力竞品。
 */

export type BreathPhase = 'inhale' | 'hold' | 'exhale'

export interface BreathTone {
  /** 起手频率（Hz） */
  fromHz: number
  /** 收尾频率（Hz） */
  toHz: number
}

/**
 * 各阶段音型。hold 为 null（不发声），原因见本文件末尾说明。
 * 频率与时长跟 4-7-8 的物理时长严格对齐：
 * 4 秒 320 → 480Hz 上行（打开、容纳），8 秒 480 → 300Hz 下行（放松、卸力）。
 */
export const BREATH_TONES: Record<BreathPhase, BreathTone | null> = {
  inhale: { fromHz: 320, toHz: 480 },
  hold: null,
  exhale: { fromHz: 480, toHz: 300 },
}

/** 峰值增益。压在 0.06 以下：手机外放、宿舍外放都只是「一点方向感」，不打扰旁人 */
export const PEAK_GAIN = 0.06

/**
 * 起手/收尾包络。30–60ms 之间取 45ms：
 * 低于 10ms 会在扬声器上听到「咔」，长于 100ms 又会让提示音「慢半拍」。
 */
const ENVELOPE_SECONDS = 0.045

type AudioContextCtor = new () => AudioContext

function audioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null
  const legacy = window as Window & { webkitAudioContext?: AudioContextCtor }
  return window.AudioContext ?? legacy.webkitAudioContext ?? null
}

/**
 * 系统是否要求减少动效。用在这里的理由：音效开关的默认值随这个偏好走，
 * 用户仍可在对话框里手动打开（偏好是默认，不是禁令）。
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

/**
 * 呼吸提示音的合成器。纯 TS，不依赖 React。
 *
 * 生命周期：unlock() 在用户手势里唤醒 AudioContext；play() 换阶段；
 * stop() 立刻收声；dispose() 释放上下文。四个方法都可重复调用（幂等），
 * 这样对话框关闭、组件卸载、动画中途暂停都不会留下悬挂的振荡器。
 */
export class BreathAudio {
  private ctx: AudioContext | null = null
  private osc: OscillatorNode | null = null
  private gain: GainNode | null = null

  /**
   * 在点击事件里调用：创建并唤醒 AudioContext。
   * 自动播放策略要求音频上下文在用户手势里创建/恢复，放在 effect 里会撞上
   * suspended 状态并刷控制台警告。失败返回 false，调用方静默降级即可。
   */
  async unlock(): Promise<boolean> {
    return (await this.ensureContext()) !== null
  }

  /**
   * 播放一个阶段的提示音。返回 false = 没有发声（静音阶段、无 AudioContext、
   * 或上下文被策略挡在 suspended）。失败不抛错：练习本身不该被音频打断。
   */
  async play(phase: BreathPhase, seconds: number): Promise<boolean> {
    const tone = BREATH_TONES[phase]
    if (!tone || !(seconds > 0)) {
      this.stop()
      return false
    }
    const ctx = await this.ensureContext()
    if (!ctx) return false

    // 先收掉上一个音（换阶段时一定走这里），保证同一时刻只有一个振荡器
    this.stop()

    const t0 = ctx.currentTime
    const dur = Math.max(seconds, ENVELOPE_SECONDS * 4)
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'

    // 频率用指数曲线：人耳对音高的感知是等比而不是等差，指数扫频才是「匀速」的升降
    osc.frequency.setValueAtTime(tone.fromHz, t0)
    osc.frequency.exponentialRampToValueAtTime(tone.toHz, t0 + dur)

    // 三段包络：淡入 45ms → 保持 → 淡出 45ms，换阶段不会出现「咔」声
    const holdFrom = t0 + ENVELOPE_SECONDS
    const holdTo = Math.max(holdFrom, t0 + dur - ENVELOPE_SECONDS)
    gain.gain.setValueAtTime(0, t0)
    gain.gain.linearRampToValueAtTime(PEAK_GAIN, holdFrom)
    gain.gain.setValueAtTime(PEAK_GAIN, holdTo)
    gain.gain.linearRampToValueAtTime(0, t0 + dur)

    osc.connect(gain)
    gain.connect(ctx.destination)
    // 自然结束时立刻断开，避免节点挂在图上被 GC 之外的引用拖住
    osc.onended = () => release(osc, gain)
    osc.start(t0)
    osc.stop(t0 + dur + 0.02)

    this.osc = osc
    this.gain = gain
    return true
  }

  /** 立刻收声：45ms 淡出后断开节点。没有正在播放的音时直接返回（幂等） */
  stop(): void {
    const ctx = this.ctx
    const osc = this.osc
    const gain = this.gain
    this.osc = null
    this.gain = null
    if (!ctx || !osc) return
    const now = ctx.currentTime
    try {
      if (gain) {
        gain.gain.cancelScheduledValues(now)
        gain.gain.setValueAtTime(Math.max(gain.gain.value, 0), now)
        gain.gain.linearRampToValueAtTime(0, now + ENVELOPE_SECONDS)
      }
      osc.stop(now + ENVELOPE_SECONDS + 0.01)
    } catch {
      // 已经停过或上下文已关闭：直接断开，不留悬挂节点
      release(osc, gain)
    }
  }

  /** 卸载对话框/组件时调用：收声并关闭上下文。之后仍可复用，ensureContext 会重建 */
  dispose(): void {
    this.stop()
    const ctx = this.ctx
    this.ctx = null
    if (ctx && ctx.state !== 'closed') {
      void ctx.close().catch(() => undefined)
    }
  }

  private async ensureContext(): Promise<AudioContext | null> {
    const Ctor = audioContextCtor()
    if (!Ctor) return null
    if (!this.ctx || this.ctx.state === 'closed') {
      try {
        this.ctx = new Ctor()
      } catch {
        this.ctx = null
        return null
      }
    }
    const ctx = this.ctx
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume()
      } catch {
        // 恢复失败（例如被浏览器策略拒绝）：静默降级，不弹错误、不打断呼吸
        return null
      }
    }
    return ctx.state === 'running' ? ctx : null
  }
}

function release(osc: OscillatorNode, gain: GainNode | null) {
  try {
    osc.disconnect()
  } catch {
    /* 节点可能已断开 */
  }
  try {
    gain?.disconnect()
  } catch {
    /* 同上 */
  }
}

/*
 * 为什么「屏息」完全静音，而不是给一个极轻的持续音：
 * 1) 屏息 7 秒的注意力任务就是「等」——一个持续音会变成默数的节拍器，把注意力从呼吸挪走；
 * 2) 极轻的持续音在手机小喇叭上很容易低到听不清、又刚好变成可听见的嗡鸣，音质不可控；
 * 3) 静音本身是清晰的阶段信号：吸气声停下 = 进入屏息，呼气声一起 = 开始卸力。
 * 所以 hold 不创建任何振荡器，只把上一个音用 45ms 淡出收干净（见 play 里的 stop）。
 */
