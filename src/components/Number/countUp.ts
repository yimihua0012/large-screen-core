/**
 * 共享数字动画调度器。
 *
 * 性能设计：
 * - 所有数字动画共用同一个 requestAnimationFrame 循环（多组件只跑一个 rAF）。
 * - 无活动动画时自动停止循环，空闲时零开销。
 * - 基于 performance.now() 时间插值，帧率波动不影响动画时长。
 */

export type EasingFn = (t: number) => number

export const easings = {
  linear: (t: number) => t,
  easeOutQuad: (t: number) => 1 - (1 - t) * (1 - t),
  easeOutCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  easeOutQuart: (t: number) => 1 - Math.pow(1 - t, 4),
  easeOutExpo: (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))
} as const

export type EasingName = keyof typeof easings

export interface TickerEntry {
  from: number
  to: number
  startTime: number
  duration: number
  easing: EasingFn
  onUpdate: (value: number) => void
  onComplete: (value: number) => void
}

const entries: TickerEntry[] = []
let running = false

function tick(now: number) {
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i]
    try {
      const elapsed = now - entry.startTime
      const t = entry.duration <= 0 ? 1 : Math.min(elapsed / entry.duration, 1)
      const eased = entry.easing(t)
      const value = entry.from + (entry.to - entry.from) * eased

      entry.onUpdate(value)

      if (t >= 1) {
        entry.onUpdate(entry.to)
        entries.splice(i, 1)
        entry.onComplete(entry.to)
      }
    } catch (err) {
      // 单个动画异常不应中断共享 rAF 循环，移除该动画并继续
      entries.splice(i, 1)
      console.error('[countUp] animation error', err)
    }
  }

  if (entries.length > 0) {
    requestAnimationFrame(tick)
  } else {
    running = false
  }
}

function ensureRunning() {
  if (!running) {
    running = true
    requestAnimationFrame(tick)
  }
}

/**
 * 启动一个数字动画，返回取消函数。
 */
export function animateNumber(entry: Omit<TickerEntry, 'startTime'>): () => void {
  const full: TickerEntry = { ...entry, startTime: performance.now() }
  entries.push(full)
  ensureRunning()

  return () => {
    const index = entries.indexOf(full)
    if (index >= 0) entries.splice(index, 1)
  }
}
