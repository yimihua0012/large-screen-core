import type { App, Plugin } from 'vue'
import LargeScreen from './components/LargeScreen/LargeScreen.vue'
import BaseChart from './components/Chart/BaseChart.vue'
import PanelBox from './components/Dashboard/PanelBox.vue'
import DynamicNumber from './components/Number/DynamicNumber.vue'

/** Vue 插件：全局注册所有组件 */
const installer: Plugin = {
  install(app: App) {
    app.component('LargeScreen', LargeScreen)
    app.component('BaseChart', BaseChart)
    app.component('PanelBox', PanelBox)
    app.component('DynamicNumber', DynamicNumber)
  }
}

export default installer

// 组件
export { LargeScreen, BaseChart, PanelBox, DynamicNumber }

// 组合式函数与工具
export { computeScale, useLargeScreen } from './components/LargeScreen/useLargeScreen'
export type { ScaleInfo, ScaleMode, UseLargeScreenInput, UseLargeScreenOptions } from './components/LargeScreen/useLargeScreen'

export { useECharts } from './components/Chart/useECharts'
export type { UseEChartsOptions } from './components/Chart/useECharts'

export { animateNumber, easings } from './components/Number/countUp'
export type { EasingFn, EasingName, TickerEntry } from './components/Number/countUp'

// echarts 按需注册实例与类型
export { echarts } from './echarts'
export type { ECOption, EChartsOption, SetOptionOpts } from './echarts'
