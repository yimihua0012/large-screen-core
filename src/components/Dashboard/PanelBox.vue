<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  title?: string
  /** 面板标题栏 */
  showHeader?: boolean
  /** 高度 */
  height?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  showHeader: true,
  height: '100%'
})

const headerVisible = computed(() => props.showHeader && !!props.title)
</script>

<template>
  <div class="panel" :style="{ height }">
    <div v-if="headerVisible" class="panel__header">
      <span class="panel__title">{{ title }}</span>
      <span class="panel__line" />
    </div>
    <div class="panel__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.panel {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 12px 14px 14px;
  background:
    linear-gradient(135deg, rgba(0, 180, 255, 0.08), transparent 30%),
    rgba(5, 32, 58, 0.55);
  border: 1px solid rgba(0, 180, 255, 0.28);
  box-shadow: 0 0 12px rgba(0, 180, 255, 0.08) inset;
}

/* 四角装饰 */
.panel::before,
.panel::after {
  content: '';
  position: absolute;
  width: 12px;
  height: 12px;
  pointer-events: none;
}

.panel::before {
  top: -1px;
  left: -1px;
  border-top: 2px solid #00b4ff;
  border-left: 2px solid #00b4ff;
}

.panel::after {
  bottom: -1px;
  right: -1px;
  border-bottom: 2px solid #00b4ff;
  border-right: 2px solid #00b4ff;
}

.panel__header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.panel__title {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
  color: #dff3ff;
  text-shadow: 0 0 8px rgba(0, 180, 255, 0.6);
}

.panel__line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, rgba(0, 180, 255, 0.6), transparent);
}

.panel__body {
  flex: 1;
  min-height: 0;
}
</style>
