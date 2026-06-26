/**
 * ScaleGantt Vue2 props 配置。
 *
 * Vue2 没有 TypeScript 类型系统兜底，所以把所有 props 集中在这里维护：
 * 1. 避免多个 `.vue` 文件重复声明同一套入参。
 * 2. 让默认值和校验规则更容易和 Vue3 版本对齐。
 */

import { DEFAULT_SCALE_GANTT_TICKS } from './constants'
import { isScaleGanttPointAlign, isScaleGanttRenderMode } from './utils'

/** ScaleGantt 容器组件入参。 */
export const scaleGanttProps = {
  /** 刻度最小值，组件内部兼容 min > max 的传法。 */
  min: {
    type: Number,
    required: true
  },
  /** 刻度最大值，组件内部兼容 min > max 的传法。 */
  max: {
    type: Number,
    required: true
  },
  /** 是否反转横向坐标。false 为从小到大，true 为从大到小。 */
  reverse: {
    type: Boolean,
    default: false
  },
  /** 多级刻度配置，建议从大刻度到小刻度传入。 */
  ticks: {
    type: Array,
    default() {
      return DEFAULT_SCALE_GANTT_TICKS
    }
  },
  /** 上方自由内容区高度，数字会转换为 px。 */
  contentHeight: {
    type: [Number, String],
    default: 180
  },
  /** 底部刻度尺高度，数字会转换为 px。 */
  rulerHeight: {
    type: [Number, String],
    default: 44
  },
  /** 浮点精度，用于避免浮点累加导致的刻度偏移。 */
  precision: {
    type: Number,
    default: 6
  },
  /** 是否允许用户通过鼠标滚轮缩放和拖拽平移刻度尺。 */
  wheelZoom: {
    type: Boolean,
    default: false
  },
  /** 最小缩放倍数，不会小于 1。 */
  minZoom: {
    type: Number,
    default: 1
  },
  /** 最大缩放倍数。 */
  maxZoom: {
    type: Number,
    default: 8
  },
  /** 每次滚轮缩放的比例步长，例如 0.15 表示每次变化 15%。 */
  zoomStep: {
    type: Number,
    default: 0.15
  }
}

/** 通用区间层组件入参。 */
export const scaleGanttRangeProps = {
  /** 区间起始刻度值。 */
  start: {
    type: Number,
    required: true
  },
  /** 区间结束刻度值。 */
  end: {
    type: Number,
    required: true
  },
  /** 区间层距离内容区顶部的位置，数字会转换为 px。 */
  top: {
    type: [Number, String],
    default: 0
  },
  /** 区间层高度，数字会转换为 px。 */
  height: {
    type: [Number, String],
    default: 24
  },
  /** 起止标签距离区间层的间距，数字会转换为 px。 */
  labelOffset: {
    type: [Number, String],
    default: 8
  },
  /** 区间渲染模式。layout 修改 left/width，transform 修改 transform 和 CSS 变量。 */
  renderMode: {
    type: String,
    default: 'layout',
    validator: isScaleGanttRenderMode
  }
}

/** ScaleGanttBar 包裹组件入参。 */
export const scaleGanttBarProps = {
  /** bar 起始刻度值。 */
  start: {
    type: Number,
    required: true
  },
  /** bar 结束刻度值。 */
  end: {
    type: Number,
    required: true
  },
  /** bar 距离内容区顶部的位置，数字会转换为 px。 */
  top: {
    type: [Number, String],
    default: 24
  },
  /** bar 高度，数字会转换为 px。 */
  height: {
    type: [Number, String],
    default: 28
  },
  /** bar 的区间渲染模式。 */
  renderMode: {
    type: String,
    default: 'layout',
    validator: isScaleGanttRenderMode
  }
}

/** ScaleGanttPoint 单点数据组件入参。 */
export const scaleGanttPointProps = {
  /** 单点绑定的刻度值。 */
  value: {
    type: Number,
    required: true
  },
  /** 单点距离内容区顶部的位置，数字会转换为 px。 */
  top: {
    type: [Number, String],
    default: 0
  },
  /** 单点内容相对刻度线的水平对齐方式。 */
  alignX: {
    type: String,
    default: 'center',
    validator: isScaleGanttPointAlign
  },
  /** 单点内容相对 top 位置的垂直对齐方式。 */
  alignY: {
    type: String,
    default: 'center',
    validator: isScaleGanttPointAlign
  }
}

/** ScaleGanttRangeLabel 独立标签组件入参。 */
export const scaleGanttRangeLabelProps = {
  /** 标签绑定的区间起始刻度值。 */
  start: {
    type: Number,
    required: true
  },
  /** 标签绑定的区间结束刻度值。 */
  end: {
    type: Number,
    required: true
  },
  /** 标签定位锚点，支持 start、center、end。 */
  anchor: {
    type: String,
    default: 'center',
    validator(value) {
      return value === 'start' || value === 'center' || value === 'end'
    }
  },
  /** 标签位于 bar 上方还是下方。 */
  placement: {
    type: String,
    default: 'top',
    validator(value) {
      return value === 'top' || value === 'bottom'
    }
  },
  /** 标签内容相对锚点的水平对齐方式。 */
  align: {
    type: String,
    default: 'center',
    validator(value) {
      return value === 'start' || value === 'center' || value === 'end'
    }
  },
  /** 目标 bar 距离内容区顶部的位置。 */
  barTop: {
    type: [Number, String],
    required: true
  },
  /** 目标 bar 的高度。 */
  barHeight: {
    type: [Number, String],
    required: true
  },
  /** 标签和 bar 之间的间距。 */
  offset: {
    type: [Number, String],
    default: 4
  }
}
