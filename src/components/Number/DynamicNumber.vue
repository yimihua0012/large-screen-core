<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { animateNumber, easings, type EasingName } from './countUp'

interface Props {
  /** 目标数值 */
  value: number
  /** 动画时长（ms），0 表示直接显示 */
  duration?: number
  /** 缓动函数 */
  easing?: EasingName
  /** 小数位数 */
  decimals?: number
  /** 千分位分隔符 */
  separator?: boolean
  /** 千分位分隔字符，空字符串时不分隔 */
  separatorChar?: string
  /** 前缀 */
  prefix?: string
  /** 后缀 */
  suffix?: string
  /** 挂载后是否从 0 播放 */
  autoStart?: boolean
  /** 页面/标签页隐藏时直接跳到目标值，避免后台无效动画 */
  suspendWhenHidden?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  value: 0,
  duration: 1200,
  easing: 'easeOutExpo',
  decimals: 0,
  separator: true,
  separatorChar: ',',
  prefix: '',
  suffix: '',
  autoStart: true,
  suspendWhenHidden: true
})

const display = ref(props.autoStart ? 0 : sanitize(props.value))
let cancelCurrent: (() => void) | null = null

/** 脏值防御：NaN/Infinity 归一为 0，避免 toFixed 输出 "NaN" 与无限动画 */
function sanitize(v: number): number {
  return Number.isFinite(v) ? v : 0
}

const play = () => {
  cancelCurrent?.()
  const from = sanitize(display.value)
  const to = sanitize(props.value)
  if (from === to) {
    display.value = to
    cancelCurrent = null
    return
  }
  cancelCurrent = animateNumber({
    from,
    to,
    duration: props.duration,
    easing: easings[props.easing],
    onUpdate: (v) => {
      display.value = v
    },
    onComplete: () => {
      display.value = to
      cancelCurrent = null
    }
  })
}

const stop = () => {
  cancelCurrent?.()
  cancelCurrent = null
}

/** 页面不可见时跳过动画，可见时重新播放 */
const onVisibilityChange = () => {
  if (document.hidden) {
    stop()
    display.value = sanitize(props.value)
  } else {
    play()
  }
}

watch(() => props.value, play)

onMounted(() => {
  if (props.autoStart && props.value !== display.value) play()
  if (props.suspendWhenHidden) {
    document.addEventListener('visibilitychange', onVisibilityChange)
  }
})

onBeforeUnmount(() => {
  stop()
  if (props.suspendWhenHidden) {
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
})

/** 每秒格式化，利用 computed 缓存 */
const formatted = computed(() => {
  const fixed = display.value.toFixed(props.decimals)
  const dotIndex = fixed.indexOf('.')
  const intPart = dotIndex === -1 ? fixed : fixed.slice(0, dotIndex)
  const decPart = dotIndex === -1 ? '' : fixed.slice(dotIndex)
  const intStr = props.separator && props.separatorChar ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, props.separatorChar) : intPart
  return `${props.prefix}${intStr}${decPart}${props.suffix}`
})
</script>

<template>
  <span class="dynamic-number">{{ formatted }}</span>
</template>
