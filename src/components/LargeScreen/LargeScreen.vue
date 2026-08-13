<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useLargeScreen, type ScaleMode } from './useLargeScreen'

interface Props {
  /** 设计稿宽度 */
  width?: number
  /** 设计稿高度 */
  height?: number
  /** 缩放模式：fit=等比留边 cover=等比铺满 stretch=拉伸铺满 */
  mode?: ScaleMode
  /** 是否自动缩放 */
  autoScale?: boolean
  /** 是否显示全屏按钮 */
  showFullscreen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  width: 1920,
  height: 1080,
  mode: 'fit',
  autoScale: true,
  showFullscreen: false
})

const { containerRef, scaleInfo, isFullscreen, refresh, toggleFullscreen } = useLargeScreen(() => ({
  designWidth: props.width,
  designHeight: props.height,
  mode: props.mode,
  autoResize: props.autoScale,
  resizeDebounce: 100
}))

const emit = defineEmits<{ (e: 'refresh'): void }>()

/** props 变化（mode/width/height）时自动重新测量 */
watch(
  () => [props.width, props.height, props.mode],
  () => refresh()
)

/** 刷新视觉反馈：短暂淡入淡出，保证每次点击都有可见响应 */
const refreshing = ref(false)
let feedbackTimer: number | null = null

const handleRefresh = () => {
  refresh()
  emit('refresh')
  refreshing.value = true
  if (feedbackTimer) window.clearTimeout(feedbackTimer)
  feedbackTimer = window.setTimeout(() => {
    refreshing.value = false
  }, 400)
}

onBeforeUnmount(() => {
  if (feedbackTimer) window.clearTimeout(feedbackTimer)
})

defineExpose({ refresh: handleRefresh })

/** 屏幕级画布样式：缩放 + 居中 */
const stageStyle = computed(() => ({
  width: `${props.width}px`,
  height: `${props.height}px`,
  transform: `translate(${scaleInfo.value.offsetX}px, ${scaleInfo.value.offsetY}px) scale(${scaleInfo.value.scaleX}, ${scaleInfo.value.scaleY})`,
  transformOrigin: '0 0'
}))
</script>

<template>
  <div class="large-screen" ref="containerRef">
    <div class="large-screen__stage" :class="{ 'large-screen__stage--refresh': refreshing }" :style="stageStyle">
      <slot />
    </div>

    <div class="large-screen__tools" v-if="showFullscreen">
      <button
        class="large-screen__tool"
        type="button"
        :title="isFullscreen ? '退出全屏' : '进入全屏'"
        @click="toggleFullscreen"
      >
        {{ isFullscreen ? '退出全屏' : '全屏' }}
      </button>
      <button class="large-screen__tool" type="button" title="刷新缩放" @click="handleRefresh">
        刷新
      </button>
    </div>
  </div>
</template>

<style scoped>
.large-screen {
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: transparent;
}

.large-screen__stage {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
}

.large-screen__stage--refresh {
  animation: large-screen-pulse 0.4s ease;
}

@keyframes large-screen-pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.55;
  }
}

.large-screen__tools {
  position: fixed;
  z-index: 1000;
  top: 16px;
  right: 16px;
  display: flex;
  gap: 8px;
}

.large-screen__tool {
  padding: 6px 14px;
  border: 1px solid rgba(0, 180, 255, 0.5);
  border-radius: 4px;
  background: rgba(0, 30, 60, 0.6);
  color: #7fd7ff;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.large-screen__tool:hover {
  background: rgba(0, 120, 200, 0.4);
  color: #fff;
}
</style>
