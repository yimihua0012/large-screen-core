<script setup lang="ts">
import { ref, watch } from 'vue'
import { useECharts } from './useECharts'
import type { ECOption } from '../../echarts'

interface Props {
  /** ECharts 配置 */
  option?: ECOption
  /** 高度（默认 100%） */
  height?: string
  /** 初始化时立即渲染 option */
  immediate?: boolean
  /** 加载状态（展示 loading 动画） */
  loading?: boolean
  /** 是否自动 resize */
  autoResize?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  option: undefined,
  height: '100%',
  immediate: true,
  loading: false,
  autoResize: true
})

const elRef = ref<HTMLDivElement | null>(null)

const { getInstance, isInit, setOption } = useECharts(elRef, {
  autoResize: props.autoResize
})

watch(
  () => props.loading,
  (val) => {
    if (val) {
      getInstance()?.showLoading('default', {
        text: '',
        maskColor: 'rgba(0, 20, 40, 0.3)',
        color: '#00b4ff',
        spinnerRadius: 12
      })
    } else {
      getInstance()?.hideLoading()
    }
  },
  { immediate: true }
)

watch(
  [isInit, () => props.option],
  ([init, opt]) => {
    // 图表初始化完成且存在 option 时渲染；后续 option 变化（含深层变更）也由此驱动
    if (init && props.immediate && opt) setOption(opt, { notMerge: true })
  },
  { deep: true }
)

defineExpose({
  getInstance,
  isInit,
  setOption
})
</script>

<template>
  <div class="base-chart" :style="{ height }">
    <div ref="elRef" class="base-chart__canvas" />
  </div>
</template>

<style scoped>
.base-chart {
  width: 100%;
  min-height: 120px;
}

.base-chart__canvas {
  width: 100%;
  height: 100%;
}
</style>
