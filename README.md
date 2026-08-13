# large-screen-core

大屏可视化核心组件库（Vue 3 + TypeScript + ECharts）。

包含 4 个核心组件：

| 组件 | 说明 |
| --- | --- |
| `LargeScreen` | 大屏自适应缩放容器，支持 fit / cover / stretch 三种模式与全屏 |
| `BaseChart` | ECharts 图表封装，自动初始化 / 更新 / 销毁 / resize |
| `PanelBox` | 带标题栏与四角装饰的深色面板容器 |
| `DynamicNumber` | 数字滚动动画，共享 rAF 调度器 |

同时导出 `useLargeScreen`、`useECharts`、`animateNumber`、`echarts` 等组合式函数与工具。

## 安装

```bash
npm install large-screen-core echarts vue
```

## 快速开始

### 方式一：全局注册（Vue 插件）

```ts
import { createApp } from 'vue'
import LargeScreenCore from 'large-screen-core'
import 'large-screen-core/style.css'
import App from './App.vue'

createApp(App).use(LargeScreenCore).mount('#app')
```

### 方式二：按需导入

```vue
<script setup lang="ts">
import { LargeScreen, BaseChart, PanelBox, DynamicNumber } from 'large-screen-core'
import 'large-screen-core/style.css'
</script>

<template>
  <LargeScreen :width="1920" :height="1080" :mode="'fit'" :show-fullscreen="true">
    <div class="page">
      <PanelBox title="核心指标" height="300px">
        <DynamicNumber :value="2860" suffix="万元" />
        <BaseChart :option="chartOption" />
      </PanelBox>
    </div>
  </LargeScreen>
</template>
```

> 导入 `large-screen-core` 时会自动按需注册 ECharts 常用图表与组件（Bar / Line / Pie / Gauge / Radar / Scatter 等），可直接在 `option` 中使用。

## LargeScreen 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `width` | `number` | `1920` | 设计稿宽度 |
| `height` | `number` | `1080` | 设计稿高度 |
| `mode` | `'fit' \| 'cover' \| 'stretch'` | `'fit'` | 等比留边 / 等比铺满 / 拉伸铺满 |
| `autoScale` | `boolean` | `true` | 是否监听容器变化自动缩放 |
| `showFullscreen` | `boolean` | `false` | 是否显示全屏 / 刷新按钮 |

## BaseChart 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `option` | `ECOption` | `undefined` | ECharts 配置项 |
| `height` | `string` | `'100%'` | 容器高度 |
| `immediate` | `boolean` | `true` | 初始化后立即渲染 |
| `loading` | `boolean` | `false` | 加载动画 |
| `autoResize` | `boolean` | `true` | 自动自适应 |

## DynamicNumber 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | `0` | 目标数值 |
| `duration` | `number` | `1200` | 动画时长 ms，0 直接显示 |
| `easing` | `EasingName` | `'easeOutExpo'` | 缓动函数 |
| `decimals` | `number` | `0` | 小数位数 |
| `separator` | `boolean` | `true` | 千分位分隔 |
| `prefix` / `suffix` | `string` | `''` | 前缀 / 后缀 |
| `autoStart` | `boolean` | `true` | 挂载后从 0 播放 |
| `suspendWhenHidden` | `boolean` | `true` | 页面隐藏时跳过动画 |

## 组合式函数

```ts
import { useLargeScreen, useECharts, animateNumber, echarts } from 'large-screen-core'

// 自适应缩放（直接传对象）
const { containerRef, scaleInfo, toggleFullscreen } = useLargeScreen({ designWidth: 1920, designHeight: 1080 })

// 或传函数入参：每次测量实时读取最新值，mode/width/height 变化即刻生效
const { scaleInfo: reactiveScale } = useLargeScreen(() => ({
  designWidth: props.width,
  designHeight: props.height,
  mode: currentMode.value
}))

// ECharts 实例
const elRef = ref<HTMLElement | null>(null)
const { getInstance, setOption } = useECharts(elRef, { autoResize: true })

// 数字动画
animateNumber({ from: 0, to: 100, duration: 1000, easing: (t) => t, onUpdate: console.log, onComplete: console.log })
```

## 开发与构建

```bash
npm install      # 安装依赖
npm run dev      # 本地调试
npm run build    # 类型检查 + 打包（dist：ESM / d.ts / style.css）
npm run typecheck
```

## 依赖

- `vue` (^3.5) 与 `echarts` (^5.5 或 ^6) 为 peerDependencies，需由使用方安装。
- 包为 ESM 输出，包含完整 TypeScript 类型声明（`echarts` 5.6+ 为 ESM-only，故不提供 CJS）。
- 建议使用 `echarts` ^6.1.0（5.x 存在已修复的 XSS 漏洞，见 GHSA-fgmj-fm8m-jvvx）。
