import * as echarts from 'echarts/core'
import type { EChartsOption, SetOptionOpts } from 'echarts'
import type { ComposeOption } from 'echarts/core'
import type { BarSeriesOption, LineSeriesOption, PieSeriesOption, GaugeSeriesOption, RadarSeriesOption, ScatterSeriesOption } from 'echarts/charts'
import type { GridComponentOption, TooltipComponentOption, LegendComponentOption, TitleComponentOption, DatasetComponentOption, ToolboxComponentOption, MarkLineComponentOption, GraphicComponentOption, AxisPointerComponentOption } from 'echarts/components'

// 按需引入图表
import { BarChart, LineChart, PieChart, GaugeChart, RadarChart, ScatterChart } from 'echarts/charts'
// 按需引入组件
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  DatasetComponent,
  ToolboxComponent,
  MarkLineComponent,
  GraphicComponent,
  AxisPointerComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([
  BarChart,
  LineChart,
  PieChart,
  GaugeChart,
  RadarChart,
  ScatterChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  DatasetComponent,
  ToolboxComponent,
  MarkLineComponent,
  GraphicComponent,
  AxisPointerComponent,
  CanvasRenderer
])

export type ECOption = ComposeOption<
  | BarSeriesOption
  | LineSeriesOption
  | PieSeriesOption
  | GaugeSeriesOption
  | RadarSeriesOption
  | ScatterSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | LegendComponentOption
  | TitleComponentOption
  | DatasetComponentOption
  | ToolboxComponentOption
  | MarkLineComponentOption
  | GraphicComponentOption
  | AxisPointerComponentOption
>

export { echarts }
export type { EChartsOption, SetOptionOpts }
