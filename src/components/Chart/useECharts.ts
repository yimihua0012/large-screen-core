import { onBeforeUnmount, onMounted, shallowRef, type Ref } from 'vue'
import { echarts, type ECOption } from '../../echarts'
import type { EChartsType } from 'echarts/core'

export interface UseEChartsOptions {
  /** 初始配置 */
  option?: ECOption
  /** 是否启用自动 resize */
  autoResize?: boolean
  /** resize 防抖（ms） */
  resizeDebounce?: number
  /** 设置 option 时是否 merge */
  notMerge?: boolean
  /** canvas 像素比上限，高分屏保持清晰同时避免渲染开销过大 */
  pixelRatio?: number
}

/**
 * ECharts 实例组合式函数，封装初始化、更新、销毁与自适应。
 */
export function useECharts(elRef: Ref<HTMLElement | null>, options: UseEChartsOptions = {}) {
  const { option, autoResize = true, resizeDebounce = 100, notMerge = false, pixelRatio } = options

  const chartRef = shallowRef<EChartsType | null>(null)
  const isInit = shallowRef(false)

  let ro: ResizeObserver | null = null
  let timer: number | null = null

  const init = () => {
    const el = elRef.value
    if (!el) return
    if (chartRef.value) return

    const dpr = pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2)
    const chart = echarts.init(el, undefined, { renderer: 'canvas', devicePixelRatio: dpr })
    chartRef.value = chart
    isInit.value = true

    if (option) chart.setOption(option, { notMerge })

    if (autoResize) {
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => scheduleResize())
        ro.observe(el)
      } else {
        window.addEventListener('resize', scheduleResize)
      }
    }
  }

  const scheduleResize = () => {
    if (timer) window.clearTimeout(timer)
    timer = window.setTimeout(() => chartRef.value?.resize(), resizeDebounce)
  }

  const resize = () => {
    chartRef.value?.resize()
  }

  const setOption = (opt: ECOption, opts?: { notMerge?: boolean }) => {
    chartRef.value?.setOption(opt, { notMerge: opts?.notMerge ?? notMerge })
  }

  const getInstance = () => chartRef.value

  const destroy = () => {
    if (timer) window.clearTimeout(timer)
    ro?.disconnect()
    ro = null
    if (typeof ResizeObserver === 'undefined') {
      window.removeEventListener('resize', scheduleResize)
    }
    chartRef.value?.dispose()
    chartRef.value = null
    isInit.value = false
  }

  onMounted(() => {
    init()
  })

  onBeforeUnmount(() => {
    destroy()
  })

  return {
    chartRef,
    isInit,
    init,
    resize,
    setOption,
    getInstance,
    destroy
  }
}
