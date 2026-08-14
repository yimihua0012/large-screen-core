import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

/** 缩放模式 */
export type ScaleMode = 'fit' | 'cover' | 'stretch' | 'exact'

export interface ScaleInfo {
  /** X 轴缩放比例 */
  scaleX: number
  /** Y 轴缩放比例 */
  scaleY: number
  /** 缩放后实际宽度 */
  width: number
  /** 缩放后实际高度 */
  height: number
  /** 居中偏移 X（黑边场景） */
  offsetX: number
  /** 居中偏移 Y（黑边场景） */
  offsetY: number
  /** 缩放单值 */
  scale: number
}

export interface UseLargeScreenOptions {
  /** 设计稿宽度 */
  designWidth?: number
  /** 设计稿高度 */
  designHeight?: number
  /** 缩放模式 */
  mode?: ScaleMode
  /** 是否监听窗口变化自动缩放 */
  autoResize?: boolean
  /** 防抖延迟（ms） */
  resizeDebounce?: number
}

/** 支持直接传配置对象，或传函数以实时读取最新配置（如响应式 props） */
export type UseLargeScreenInput = UseLargeScreenOptions | (() => UseLargeScreenOptions)

const DEFAULT_DESIGN_WIDTH = 1920
const DEFAULT_DESIGN_HEIGHT = 1080

/**
 * 根据设计稿尺寸与容器实际尺寸计算缩放比例
 */
export function computeScale(
  designWidth: number,
  designHeight: number,
  clientWidth: number,
  clientHeight: number,
  mode: ScaleMode = 'fit'
): ScaleInfo {
  const safeW = Math.max(clientWidth, 1)
  const safeH = Math.max(clientHeight, 1)

  const ratioX = safeW / designWidth
  const ratioY = safeH / designHeight

  let scaleX = ratioX
  let scaleY = ratioY
  let offsetX = 0
  let offsetY = 0
  let scale = 1

  switch (mode) {
    case 'fit':
      // 等比缩放，留黑边居中
      scaleX = scaleY = Math.min(ratioX, ratioY)
      offsetX = (safeW - designWidth * scaleX) / 2
      offsetY = (safeH - designHeight * scaleY) / 2
      scale = scaleX
      break
    case 'cover':
      // 等比缩放铺满，超出部分裁剪
      scaleX = scaleY = Math.max(ratioX, ratioY)
      offsetX = (safeW - designWidth * scaleX) / 2
      offsetY = (safeH - designHeight * scaleY) / 2
      scale = scaleX
      break
    case 'stretch':
      // 拉伸铺满，不保持比例
      offsetX = 0
      offsetY = 0
      scale = 1
      break
    case 'exact':
      // 原图 1:1，不缩放、不偏移
      scaleX = 1
      scaleY = 1
      offsetX = 0
      offsetY = 0
      scale = 1
      break
  }

  return {
    scaleX,
    scaleY,
    width: designWidth * scaleX,
    height: designHeight * scaleY,
    offsetX,
    offsetY,
    scale
  }
}

/**
 * 大屏自适应缩放组合式函数。
 * 监听容器尺寸变化，返回缩放信息与手动控制方法。
 */
export function useLargeScreen(input: UseLargeScreenInput = {}) {
  /** 每次测量实时读取最新配置，props 变化（mode/width/height）即刻生效 */
  const getOptions = (): Required<UseLargeScreenOptions> => {
    const opts = typeof input === 'function' ? input() : input
    return {
      designWidth: opts.designWidth ?? DEFAULT_DESIGN_WIDTH,
      designHeight: opts.designHeight ?? DEFAULT_DESIGN_HEIGHT,
      mode: opts.mode ?? 'fit',
      autoResize: opts.autoResize ?? true,
      resizeDebounce: opts.resizeDebounce ?? 200
    }
  }

  /** 容器元素引用 */
  const containerRef = shallowRef<HTMLElement | null>(null)
  /** 当前缩放信息 */
  const scaleInfo = ref<ScaleInfo>(computeScale(getOptions().designWidth, getOptions().designHeight, getOptions().designWidth, getOptions().designHeight, getOptions().mode))
  /** 当前是否处于全屏（兼容 webkit 前缀） */
  const isFullscreen = ref(false)

  let resizeTimer: number | null = null
  let ro: ResizeObserver | null = null

  const getFullscreenElement = () =>
    document.fullscreenElement ?? (document as Document & { webkitFullscreenElement?: Element | null }).webkitFullscreenElement ?? null

  const onFullscreenChange = () => {
    isFullscreen.value = !!getFullscreenElement()
  }

  const measure = () => {
    const el = containerRef.value
    if (!el) return
    const { designWidth, designHeight, mode } = getOptions()
    scaleInfo.value = computeScale(designWidth, designHeight, el.clientWidth, el.clientHeight, mode)
  }

  const onResize = () => {
    const { autoResize, resizeDebounce } = getOptions()
    if (!autoResize) return
    if (resizeTimer) window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(measure, resizeDebounce)
  }

  /** 立即重新测量（无需防抖） */
  const refresh = () => {
    measure()
  }

  /** 重置缩放（与自动缩放一致） */
  const resetScale = () => {
    if (getOptions().autoResize) return
    measure()
  }

  /** 切换全屏（状态由 fullscreenchange 事件同步，兼容 webkit 前缀） */
  const toggleFullscreen = async () => {
    const el = containerRef.value
    if (!el) return

    const doc = document as Document & {
      exitFullscreen?: () => Promise<void>
      webkitExitFullscreen?: () => void
      webkitFullscreenElement?: Element | null
    }
    const elWithWebkit = el as HTMLElement & {
      webkitRequestFullscreen?: () => void
      mozRequestFullScreen?: () => void
    }

    try {
      if (!getFullscreenElement()) {
        if (el.requestFullscreen) {
          await el.requestFullscreen()
        } else if (elWithWebkit.webkitRequestFullscreen) {
          elWithWebkit.webkitRequestFullscreen()
        } else if (elWithWebkit.mozRequestFullScreen) {
          elWithWebkit.mozRequestFullScreen()
        } else {
          console.warn('[LargeScreen] 当前浏览器不支持全屏 API')
          return
        }
      } else if (doc.exitFullscreen) {
        await doc.exitFullscreen()
      } else if (doc.webkitExitFullscreen) {
        doc.webkitExitFullscreen()
      }
    } catch (err) {
      console.error('[LargeScreen] 全屏切换失败', err)
    }
  }

  const bind = () => {
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize)
      if (containerRef.value) ro.observe(containerRef.value)
    } else {
      window.addEventListener('resize', onResize)
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    document.addEventListener('webkitfullscreenchange', onFullscreenChange)
  }

  const unbind = () => {
    if (resizeTimer) window.clearTimeout(resizeTimer)
    ro?.disconnect()
    ro = null
    if (typeof ResizeObserver === 'undefined') {
      window.removeEventListener('resize', onResize)
    }
    document.removeEventListener('fullscreenchange', onFullscreenChange)
    document.removeEventListener('webkitfullscreenchange', onFullscreenChange)
  }

  onMounted(() => {
    measure()
    bind()
  })

  onBeforeUnmount(() => {
    unbind()
  })

  return {
    containerRef,
    scaleInfo,
    isFullscreen,
    refresh,
    resetScale,
    toggleFullscreen
  }
}
