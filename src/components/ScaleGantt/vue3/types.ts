import type { CSSProperties, InjectionKey, Ref } from 'vue'

/** 区间渲染模式。layout 优先显示质量，transform 优先高频更新性能。 */
export type ScaleGanttRenderMode = 'layout' | 'transform'

/** 单点内容相对刻度坐标的对齐方式。 */
export type ScaleGanttPointAlign = 'start' | 'center' | 'end'

/** 当前刻度尺可视范围和缩放比例。 */
export type ScaleGanttZoomState = {
  /** 当前可视范围的最小刻度值。 */
  min: number
  /** 当前可视范围的最大刻度值。 */
  max: number
  /** 相对完整刻度范围的缩放倍数。 */
  zoom: number
}

/** 用户触发的可视范围交互类型。 */
export type ScaleGanttInteractionType = 'zoom' | 'pan'

/** 用户触发滚动/拖拽后抛出的交互事件载荷。 */
export type ScaleGanttInteractionEvent = {
  /** 本次交互类型。 */
  type: ScaleGanttInteractionType
  /** 交互完成后的最新可视范围。 */
  visibleMin: number
  /** 交互完成后的最新可视范围。 */
  visibleMax: number
  /** 交互完成后的最新缩放倍数。 */
  zoom: number
}

/** 组件内部最终用于渲染的一条刻度线。 */
export type ScaleGanttRenderedTick = {
  /** v-for 使用的稳定 key。 */
  key: string
  /** 刻度数值。 */
  value: number
  /** 刻度在容器中的百分比位置。 */
  percent: number
  /** 刻度线高度，单位 px。 */
  height: number
  /** 刻度文案。未设置时只渲染刻度线。 */
  label?: string
  /** 业务侧追加的 class。 */
  className?: string
  /** 当前刻度所属层级，用于生成默认层级样式。 */
  levelIndex: number
}

/** 单层刻度配置。多层刻度通过数组从大刻度到小刻度传入。 */
export type ScaleGanttTickConfig = {
  /** 当前刻度层级的步长，例如 10、5、1。 */
  step: number
  /** 刻度线高度，传数字时单位为 px。 */
  height?: number
  /** 是否在该层级刻度下方展示文案。通常只给主刻度开启。 */
  label?: boolean
  /** 刻度文案格式化函数，未传时直接展示数值。 */
  formatter?: (value: number) => string
  /** 给该层级刻度线追加的 class，方便业务侧覆盖样式。 */
  className?: string
}

/** ScaleGantt 组件入参。 */
export type ScaleGanttProps = {
  /** 刻度最小值。组件内部会自动兼容 min > max 的传法。 */
  min: number
  /** 刻度最大值。组件内部会自动兼容 min > max 的传法。 */
  max: number
  /** 是否反转横向坐标。false 为从小到大，true 为从大到小。 */
  reverse?: boolean
  /** 多级刻度配置。建议按大刻度到小刻度传入。 */
  ticks?: ScaleGanttTickConfig[]
  /** 上方自由内容区高度，数字会被转换为 px。 */
  contentHeight?: number | string
  /** 底部刻度尺高度，数字会被转换为 px。 */
  rulerHeight?: number | string
  /** 小数精度，用于避免浮点累加导致的刻度偏移。 */
  precision?: number
  /** 是否允许用户通过鼠标滚轮放大/缩小刻度尺。 */
  wheelZoom?: boolean
  /** 最小缩放倍数，不能小于 1。 */
  minZoom?: number
  /** 最大缩放倍数。 */
  maxZoom?: number
  /** 每次滚轮缩放的比例步长，例如 0.15 表示每次变化 15%。 */
  zoomStep?: number
}

/** 应用默认值之后的 ScaleGantt 组件入参。 */
export type ScaleGanttResolvedProps = Required<ScaleGanttProps>

/** ScaleGanttBar 示例组件入参。业务侧也可以直接用 useScaleGantt 自己实现 bar。 */
export type ScaleGanttBarProps = {
  /** bar 起始刻度值。 */
  start: number
  /** bar 结束刻度值。 */
  end: number
  /** bar 距离内容区顶部的位置，数字会被转换为 px。 */
  top?: number | string
  /** bar 高度，数字会被转换为 px。 */
  height?: number | string
  /** 区间渲染模式。layout 圆角稳定，transform 高频更新更友好。 */
  renderMode?: ScaleGanttRenderMode
}

export type ScaleGanttRangeLabelPlacement = 'top' | 'bottom'

export type ScaleGanttRangeLabelProps = {
  start: number
  end: number
  anchor?: ScaleGanttPointAlign
  placement?: ScaleGanttRangeLabelPlacement
  align?: ScaleGanttPointAlign
  barTop: number | string
  barHeight: number | string
  offset?: number | string
}

/** 通用区间层组件入参。 */
export type ScaleGanttRangeProps = {
  /** 区间起始刻度值。 */
  start: number
  /** 区间结束刻度值。 */
  end: number
  /** 区间层距离内容区顶部的位置，数字会被转换为 px。 */
  top?: number | string
  /** 区间层高度，数字会被转换为 px。 */
  height?: number | string
  /** 开始/结束标签距离 bar 上方的间距，数字会被转换为 px。 */
  labelOffset?: number | string
  /** 区间渲染模式。layout 圆角稳定，transform 高频更新更友好。 */
  renderMode?: ScaleGanttRenderMode
}

/** 单点数据组件入参。 */
export type ScaleGanttPointProps = {
  /** 单点绑定的刻度值。 */
  value: number
  /** 单点距离内容区顶部的位置，数字会被转换为 px。 */
  top?: number | string
  /** 单点内容相对刻度线的水平对齐方式。 */
  alignX?: ScaleGanttPointAlign
  /** 单点内容相对 top 位置的垂直对齐方式。 */
  alignY?: ScaleGanttPointAlign
}

/** 默认 slot 暴露给使用方的坐标工具。 */
export type ScaleGanttSlotProps = {
  /** 原始 min 入参。 */
  min: number
  /** 原始 max 入参。 */
  max: number
  /** 当前是否反转横向坐标。 */
  reverse: boolean
  /** 当前可视范围的最小刻度值。 */
  visibleMin: number
  /** 当前可视范围的最大刻度值。 */
  visibleMax: number
  /** 当前相对完整刻度范围的缩放倍数。 */
  zoom: number
  /** 把刻度值转换为 0-100 的百分比位置。 */
  valueToPercent: (value: number) => number
  /** 把单点刻度转换为可直接绑定到元素上的定位样式。 */
  valueToStyle: (value: number) => CSSProperties
  /** 把单点刻度转换为 transform 定位层样式，适合高频实时更新。 */
  valueToLayerTransformStyle: (value: number) => CSSProperties
  /** 把起止刻度转换为可直接绑定到条形元素上的 left/width 样式。 */
  rangeToStyle: (start: number, end: number) => CSSProperties
  /** 把起止刻度转换为 transform 定位层样式，适合高频实时更新。 */
  rangeToTransformStyle: (start: number, end: number) => CSSProperties
  rangeAnchorToValue: (start: number, end: number, anchor?: ScaleGanttPointAlign) => number
  rangeAnchorToLayerTransformStyle: (
    start: number,
    end: number,
    anchor?: ScaleGanttPointAlign
  ) => CSSProperties
  /** 把任意值限制在当前刻度范围内。 */
  clampValue: (value: number) => number
  /** 归一化起止值，返回从小到大的范围。 */
  normalizeRange: (start: number, end: number) => [number, number]
  /** 重置滚轮缩放，让可视范围恢复到完整刻度范围。 */
  resetZoom: () => void
}

/** provide/inject 共享的上下文类型。 */
export type ScaleGanttContext = ScaleGanttSlotProps

/** provide/inject 的唯一 key，避免和其他组件上下文冲突。 */
export const scaleGanttKey: InjectionKey<ScaleGanttContext> = Symbol('ScaleGanttContext')
export const scaleGanttLayerHostKey: InjectionKey<Ref<HTMLElement | null>> =
  Symbol('ScaleGanttLayerHost')
