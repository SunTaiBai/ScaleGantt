import { computed } from 'vue'
import type { CSSProperties } from 'vue'
import type {
  ScaleGanttContext,
  ScaleGanttRenderedTick,
  ScaleGanttResolvedProps,
  ScaleGanttSlotProps,
  ScaleGanttTickConfig
} from '../types'
import type { ScaleGanttZoomContext } from './useScaleGanttZoom'
import { toCssSize } from '../shared/utils'

/** 默认多级刻度配置。 */
export const DEFAULT_SCALE_GANTT_TICKS: ScaleGanttTickConfig[] = [
  { step: 10, height: 18, label: true },
  { step: 5, height: 12 },
  { step: 1, height: 6 }
]

/**
 * 创建 ScaleGantt 的坐标模型和上下文。
 *
 * @param props - 已经应用默认值的组件 props。
 * @param zoomContext - 当前可视范围和缩放控制上下文。
 * @returns 组件渲染、slot 和 provide 需要的响应式数据及工具方法。
 */
export function useScaleGanttModel(
  props: ScaleGanttResolvedProps,
  zoomContext: ScaleGanttZoomContext
) {
  const lowerBound = computed(() => zoomContext.visibleLowerBound.value)
  const upperBound = computed(() => zoomContext.visibleUpperBound.value)
  const span = computed(() => upperBound.value - lowerBound.value)

  const contentHeightValue = computed(() => toCssSize(props.contentHeight))
  const rulerHeightValue = computed(() => toCssSize(props.rulerHeight))

  // 先过滤非法步长，再按从大到小排序。重复位置优先保留大刻度。
  const validTicks = computed(() =>
    props.ticks
      .filter((tick) => Number.isFinite(tick.step) && tick.step > 0)
      .slice()
      .sort((left, right) => right.step - left.step)
  )

  const renderedTicks = computed<ScaleGanttRenderedTick[]>(() => {
    if (span.value <= 0) {
      return []
    }

    // 用数值 key 去重，避免主刻度和小刻度在同一个位置重复绘制。
    const occupiedValues = new Set<string>()
    const nextTicks: ScaleGanttRenderedTick[] = []

    validTicks.value.forEach((tick, levelIndex) => {
      // 从当前步长能覆盖到的第一个刻度开始，避免 min 不是 step 整数倍时漏刻度。
      const firstValue = Math.ceil(lowerBound.value / tick.step) * tick.step

      for (let value = firstValue; value <= upperBound.value; value += tick.step) {
        const normalizedValue = normalizePrecision(value)

        if (normalizedValue < lowerBound.value || normalizedValue > upperBound.value) {
          continue
        }

        const valueKey = normalizedValue.toFixed(props.precision)

        if (occupiedValues.has(valueKey)) {
          continue
        }

        occupiedValues.add(valueKey)
        nextTicks.push({
          key: `${levelIndex}-${valueKey}`,
          value: normalizedValue,
          percent: valueToPercent(normalizedValue),
          height: tick.height ?? 8,
          label: tick.label
            ? (tick.formatter?.(normalizedValue) ?? String(normalizedValue))
            : undefined,
          className: tick.className,
          levelIndex
        })
      }
    })

    return nextTicks.sort((left, right) => left.percent - right.percent)
  })

  /**
   * 控制浮点精度，避免 0.1 + 0.2 这类累加误差影响刻度位置。
   *
   * @param value - 需要处理精度的数值。
   * @returns 按组件 precision 配置修正后的数值。
   */
  function normalizePrecision(value: number) {
    return Number(value.toFixed(props.precision))
  }

  /**
   * 把输入值限制在当前刻度尺边界内，防止内容画出容器。
   *
   * @param value - 需要限制范围的刻度值。
   * @returns 被限制在 lowerBound 和 upperBound 之间的刻度值。
   */
  function clampValue(value: number) {
    if (!Number.isFinite(value)) {
      return lowerBound.value
    }

    return Math.min(Math.max(value, lowerBound.value), upperBound.value)
  }

  /**
   * 归一化区间，业务传 start > end 时仍然能得到正确宽度。
   *
   * @param start - 区间起始刻度值。
   * @param end - 区间结束刻度值。
   * @returns 从小到大排列、且被限制在刻度边界内的区间。
   */
  function normalizeRange(start: number, end: number): [number, number] {
    const clampedStart = clampValue(start)
    const clampedEnd = clampValue(end)

    return clampedStart <= clampedEnd ? [clampedStart, clampedEnd] : [clampedEnd, clampedStart]
  }

  function normalizeRawRange(start: number, end: number): [number, number] {
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return [lowerBound.value, lowerBound.value]
    }

    return start <= end ? [start, end] : [end, start]
  }

  /**
   * 把刻度值映射到横向百分比位置，reverse 只在这一层处理。
   *
   * @param value - 需要转换的刻度值。
   * @returns 0 到 100 之间的横向百分比位置。
   */
  function valueToPercent(value: number) {
    if (span.value <= 0 || !Number.isFinite(value)) {
      return 0
    }

    const rawPercent = ((value - lowerBound.value) / span.value) * 100
    const percent = props.reverse ? 100 - rawPercent : rawPercent

    return Number(percent.toFixed(props.precision))
  }

  /**
   * 生成单点元素的定位样式，常用于 marker、图标、文字。
   * 该方法会更新 left，适合低频变化；高频实时变化优先使用 valueToLayerTransformStyle。
   *
   * @param value - 单点元素所在的刻度值。
   * @returns 可直接绑定到元素 style 上的定位样式。
   */
  function valueToStyle(value: number): CSSProperties {
    return {
      left: `${valueToPercent(value)}%`
    }
  }

  /**
   * 生成单点元素的 transform 定位层样式，适合高频实时变化。
   * 使用该样式的元素应当是 100% 宽的绝对定位层，真实内容放在层内的 left: 0 位置。
   *
   * @param value - 单点元素所在的刻度值。
   * @returns 只通过 transform 改变横向位置的定位层样式。
   */
  function valueToLayerTransformStyle(value: number): CSSProperties {
    return {
      left: 0,
      width: '100%',
      transform: `translate3d(${valueToPercent(value)}%, 0, 0)`
    }
  }

  /**
   * 生成区间元素的定位样式，常用于 bar、选区、背景高亮。
   * 该方法会更新 left/width，适合低频变化；高频实时变化优先使用 rangeToTransformStyle。
   *
   * @param start - 区间起始刻度值。
   * @param end - 区间结束刻度值。
   * @returns 可直接绑定到元素 style 上的 left/width 样式。
   */
  function rangeToStyle(start: number, end: number): CSSProperties {
    const [normalizedStart, normalizedEnd] = normalizeRawRange(start, end)
    const startPercent = valueToPercent(normalizedStart)
    const endPercent = valueToPercent(normalizedEnd)
    const left = Math.min(startPercent, endPercent)
    const width = Math.abs(endPercent - startPercent)

    return {
      left: `${left}%`,
      width: `${width}%`
    }
  }

  /**
   * 生成区间元素的 transform 定位层样式，适合高频实时变化。
   * 使用该样式的元素应当是 100% 宽的绝对定位层，内部 fill 使用
   * transform: scaleX(var(--scale-gantt-range-scale)) 表示区间宽度。
   *
   * @param start - 区间起始刻度值。
   * @param end - 区间结束刻度值。
   * @returns 只通过 transform 和 CSS 变量改变横向位置及区间宽度的样式。
   */
  function rangeToTransformStyle(start: number, end: number): CSSProperties {
    // 保留原始区间位置，让容器裁剪超出可视范围的内容。
    const [normalizedStart, normalizedEnd] = normalizeRawRange(start, end)
    // 把归一化后的起点转换为百分比位置，用于计算区间左边界。
    const startPercent = valueToPercent(normalizedStart)
    // 把归一化后的终点转换为百分比位置，用于计算区间右边界。
    const endPercent = valueToPercent(normalizedEnd)
    // 取较小的百分比作为定位层的 translate 起点，兼容 reverse 场景。
    const left = Math.min(startPercent, endPercent)
    // 两个百分比的差值就是区间实际宽度。
    const width = Math.abs(endPercent - startPercent)

    return {
      // 定位层始终从内容区左侧开始，实际横向位置交给 transform。
      left: 0,
      // 定位层保持 100% 宽度，内部 fill 使用 scaleX 表示实际区间宽度。
      width: '100%',
      // translate3d 只触发合成层移动，避免频繁修改 left 导致布局重算。
      transform: `translate3d(${left}%, 0, 0)`,
      // fill 的横向缩放比例，width 为 40 时 scale 为 0.4。
      '--scale-gantt-range-scale': `${width / 100}`,
      // 内容层可读取的实际区间宽度。
      '--scale-gantt-range-width': `${width}%`,
      // start 标签相对定位层左侧的偏移，reverse 时可能不是 0。
      '--scale-gantt-range-start-offset': `${startPercent - left}%`,
      // end 标签相对定位层左侧的偏移，reverse 时可能不是 width。
      '--scale-gantt-range-end-offset': `${endPercent - left}%`
    } as CSSProperties
  }

  function rangeAnchorToValue(
    start: number,
    end: number,
    anchor: 'start' | 'center' | 'end' = 'center'
  ) {
    if (anchor === 'start') {
      return clampValue(start)
    }

    if (anchor === 'end') {
      return clampValue(end)
    }

    const [normalizedStart, normalizedEnd] = normalizeRange(start, end)

    return normalizePrecision((normalizedStart + normalizedEnd) / 2)
  }

  function rangeAnchorToLayerTransformStyle(
    start: number,
    end: number,
    anchor: 'start' | 'center' | 'end' = 'center'
  ): CSSProperties {
    return valueToLayerTransformStyle(rangeAnchorToValue(start, end, anchor))
  }

  // 提供稳定的上下文对象，内部通过 getter 读取最新 props，避免 provide 出旧值。
  const context: ScaleGanttContext = {
    /** 当前刻度最小值。 */
    get min() {
      return props.min
    },
    /** 当前刻度最大值。 */
    get max() {
      return props.max
    },
    /** 当前是否反转横向坐标。 */
    get reverse() {
      return props.reverse
    },
    /** 当前可视范围的最小刻度值。 */
    get visibleMin() {
      return zoomContext.zoomState.value.min
    },
    /** 当前可视范围的最大刻度值。 */
    get visibleMax() {
      return zoomContext.zoomState.value.max
    },
    /** 当前相对完整刻度范围的缩放倍数。 */
    get zoom() {
      return zoomContext.zoomState.value.zoom
    },
    valueToPercent,
    valueToStyle,
    valueToLayerTransformStyle,
    rangeToStyle,
    rangeToTransformStyle,
    rangeAnchorToValue,
    rangeAnchorToLayerTransformStyle,
    clampValue,
    normalizeRange,
    resetZoom: zoomContext.resetZoom
  }

  const slotProps = computed<ScaleGanttSlotProps>(() => context)

  return {
    contentHeightValue,
    rulerHeightValue,
    renderedTicks,
    slotProps,
    context
  }
}
