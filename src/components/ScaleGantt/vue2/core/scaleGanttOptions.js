/**
 * ScaleGantt Vue2 核心 Options 逻辑。
 *
 * 这个文件承接 Vue3 版本中 `useScaleGanttModel` 和 `useScaleGanttZoom` 的职责：
 * 1. 计算刻度尺可视范围、刻度渲染数据和 slot props。
 * 2. 提供 value/range 到 CSS 定位样式的转换方法。
 * 3. 处理滚轮缩放和放大后的拖拽平移。
 *
 * `.vue` 文件只保留模板和少量组件胶水，业务逻辑集中在这里，后续同步 Vue3 功能时优先改这个文件。
 */

import { scaleGanttProps } from './props'
import { clampNumber, toCssSize } from './utils'

/**
 * 创建 Vue2 provide 使用的上下文对象。
 *
 * 使用 getter 读取 vm 上的最新状态，避免 provide 出去的是初始化时的旧值。
 *
 * @param {import('vue').default} vm - ScaleGantt 组件实例。
 * @returns {{ scaleGantt: object }} 注入给子组件使用的坐标上下文。
 */
export function createScaleGanttProvider(vm) {
  return {
    scaleGantt: {
      get min() {
        return vm.min
      },
      get max() {
        return vm.max
      },
      get reverse() {
        return vm.reverse
      },
      get visibleMin() {
        return vm.zoomState.min
      },
      get visibleMax() {
        return vm.zoomState.max
      },
      get zoom() {
        return vm.zoomState.zoom
      },
      valueToPercent(value) {
        return vm.valueToPercent(value)
      },
      valueToStyle(value) {
        return vm.valueToStyle(value)
      },
      valueToLayerTransformStyle(value) {
        return vm.valueToLayerTransformStyle(value)
      },
      rangeToStyle(start, end) {
        return vm.rangeToStyle(start, end)
      },
      rangeToTransformStyle(start, end) {
        return vm.rangeToTransformStyle(start, end)
      },
      rangeAnchorToValue(start, end, anchor) {
        return vm.rangeAnchorToValue(start, end, anchor)
      },
      rangeAnchorToLayerTransformStyle(start, end, anchor) {
        return vm.rangeAnchorToLayerTransformStyle(start, end, anchor)
      },
      clampValue(value) {
        return vm.clampValue(value)
      },
      normalizeRange(start, end) {
        return vm.normalizeRange(start, end)
      },
      resetZoom() {
        return vm.resetZoom()
      }
    }
  }
}

/** ScaleGantt 的响应式计算属性。 */
export const scaleGanttComputed = {
  /** 完整刻度范围的较小边界，兼容 min > max。 */
  fullLowerBound() {
    return Math.min(this.min, this.max)
  },

  /** 完整刻度范围的较大边界，兼容 min > max。 */
  fullUpperBound() {
    return Math.max(this.min, this.max)
  },

  /** 完整刻度跨度。 */
  fullSpan() {
    return this.fullUpperBound - this.fullLowerBound
  },

  /** 当前可视范围的较小边界。 */
  lowerBound() {
    return this.visibleRange[0]
  },

  /** 当前可视范围的较大边界。 */
  upperBound() {
    return this.visibleRange[1]
  },

  /** 当前可视范围跨度。 */
  span() {
    return this.upperBound - this.lowerBound
  },

  /** 归一化后的最小缩放倍数，保证不小于 1。 */
  resolvedMinZoom() {
    return Math.max(1, this.minZoom)
  },

  /** 归一化后的最大缩放倍数，保证不小于最小缩放倍数。 */
  resolvedMaxZoom() {
    return Math.max(this.resolvedMinZoom, this.maxZoom)
  },

  /** 归一化后的滚轮缩放步长，避免 0 或负数导致缩放失效。 */
  resolvedZoomStep() {
    return Math.max(0.01, this.zoomStep)
  },

  /** 当前缩放状态，暴露给 slot 和 provide。 */
  zoomState() {
    if (this.fullSpan <= 0 || this.span <= 0) {
      return {
        min: this.lowerBound,
        max: this.upperBound,
        zoom: 1
      }
    }

    return {
      min: this.lowerBound,
      max: this.upperBound,
      zoom: Number((this.fullSpan / this.span).toFixed(this.precision))
    }
  },

  /** 内容区高度对应的 CSS 值。 */
  contentHeightValue() {
    return toCssSize(this.contentHeight)
  },

  /** 刻度尺高度对应的 CSS 值。 */
  rulerHeightValue() {
    return toCssSize(this.rulerHeight)
  },

  /** 过滤非法刻度步长，并按从大到小排序，重复位置优先保留大刻度。 */
  validTicks() {
    return this.ticks
      .filter((tick) => Number.isFinite(tick.step) && tick.step > 0)
      .slice()
      .sort((left, right) => right.step - left.step)
  },

  /** 最终用于渲染的刻度线列表。 */
  renderedTicks() {
    if (this.span <= 0) {
      return []
    }

    // 同一数值可能同时命中多级刻度，用 valueKey 去重，避免重复画线。
    const occupiedValues = {}
    const nextTicks = []

    this.validTicks.forEach((tick, levelIndex) => {
      // 从当前可视范围内第一个能被 step 覆盖的位置开始生成刻度。
      const firstValue = Math.ceil(this.lowerBound / tick.step) * tick.step

      for (let value = firstValue; value <= this.upperBound; value += tick.step) {
        const normalizedValue = this.normalizePrecision(value)

        if (normalizedValue < this.lowerBound || normalizedValue > this.upperBound) {
          continue
        }

        const valueKey = normalizedValue.toFixed(this.precision)

        if (occupiedValues[valueKey]) {
          continue
        }

        occupiedValues[valueKey] = true
        nextTicks.push({
          key: `${levelIndex}-${valueKey}`,
          value: normalizedValue,
          percent: this.valueToPercent(normalizedValue),
          height: tick.height == null ? 8 : tick.height,
          label: tick.label ? this.formatTickLabel(tick, normalizedValue) : undefined,
          className: tick.className,
          levelIndex
        })
      }
    })

    return nextTicks.sort((left, right) => left.percent - right.percent)
  },

  /** 默认 slot 暴露给使用方的坐标工具和缩放状态。 */
  slotProps() {
    return {
      min: this.min,
      max: this.max,
      reverse: this.reverse,
      visibleMin: this.zoomState.min,
      visibleMax: this.zoomState.max,
      zoom: this.zoomState.zoom,
      valueToPercent: this.valueToPercent,
      valueToStyle: this.valueToStyle,
      valueToLayerTransformStyle: this.valueToLayerTransformStyle,
      rangeToStyle: this.rangeToStyle,
      rangeToTransformStyle: this.rangeToTransformStyle,
      rangeAnchorToValue: this.rangeAnchorToValue,
      rangeAnchorToLayerTransformStyle: this.rangeAnchorToLayerTransformStyle,
      clampValue: this.clampValue,
      normalizeRange: this.normalizeRange,
      resetZoom: this.resetZoom
    }
  }
}

/** ScaleGantt 的 watch 配置。 */
export const scaleGanttWatch = {
  /** min 变化后重置可视范围，避免停留在旧刻度范围。 */
  min: 'resetZoom',
  /** max 变化后重置可视范围，避免停留在旧刻度范围。 */
  max: 'resetZoom',
  /** 关闭滚轮缩放时恢复完整范围，并结束可能存在的拖拽状态。 */
  wheelZoom(enabled) {
    if (!enabled) {
      this.isPanning = false
      this.resetZoom()
    }
  }
}

/** ScaleGantt 的实例方法。 */
export const scaleGanttMethods = {
  /**
   * 控制浮点精度，避免 0.1 + 0.2 这类累加误差影响刻度位置。
   *
   * @param {number} value - 需要处理精度的数值。
   * @returns {number} 按 precision 修正后的数值。
   */
  normalizePrecision(value) {
    return Number(value.toFixed(this.precision))
  },

  /**
   * 把输入值限制在当前可视刻度范围内。
   *
   * @param {number} value - 需要限制范围的刻度值。
   * @returns {number} 被限制在 lowerBound 和 upperBound 之间的刻度值。
   */
  clampValue(value) {
    if (!Number.isFinite(value)) {
      return this.lowerBound
    }

    return Math.min(Math.max(value, this.lowerBound), this.upperBound)
  },

  /**
   * 归一化区间，并把结果限制在当前可视范围内。
   *
   * @param {number} start - 区间起始刻度值。
   * @param {number} end - 区间结束刻度值。
   * @returns {[number, number]} 从小到大排列的区间。
   */
  normalizeRange(start, end) {
    const clampedStart = this.clampValue(start)
    const clampedEnd = this.clampValue(end)

    return clampedStart <= clampedEnd ? [clampedStart, clampedEnd] : [clampedEnd, clampedStart]
  },

  /**
   * 只归一化起止顺序，不裁剪到当前可视范围。
   *
   * 这个方法用于渲染区间，保留超出当前可视范围的原始区间可以让容器裁剪更自然。
   *
   * @param {number} start - 区间起始刻度值。
   * @param {number} end - 区间结束刻度值。
   * @returns {[number, number]} 从小到大排列的原始区间。
   */
  normalizeRawRange(start, end) {
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return [this.lowerBound, this.lowerBound]
    }

    return start <= end ? [start, end] : [end, start]
  },

  /**
   * 把刻度值映射到横向百分比位置。
   *
   * @param {number} value - 需要转换的刻度值。
   * @returns {number} 0 到 100 之间的横向百分比位置。
   */
  valueToPercent(value) {
    if (this.span <= 0 || !Number.isFinite(value)) {
      return 0
    }

    const rawPercent = ((value - this.lowerBound) / this.span) * 100
    const percent = this.reverse ? 100 - rawPercent : rawPercent

    return Number(percent.toFixed(this.precision))
  },

  /**
   * 生成单点元素的 left 定位样式，适合低频变化的 marker。
   *
   * @param {number} value - 单点元素所在的刻度值。
   * @returns {object} 可直接绑定到元素 style 的定位样式。
   */
  valueToStyle(value) {
    return {
      left: `${this.valueToPercent(value)}%`
    }
  },

  /**
   * 生成单点元素的 transform 定位层样式，适合高频实时变化。
   *
   * 使用该样式的元素应当是 100% 宽的绝对定位层，真实内容放在层内 left: 0 的位置。
   *
   * @param {number} value - 单点元素所在的刻度值。
   * @returns {object} 通过 transform 改变横向位置的定位层样式。
   */
  valueToLayerTransformStyle(value) {
    return {
      left: 0,
      width: '100%',
      transform: `translate3d(${this.valueToPercent(value)}%, 0, 0)`
    }
  },

  /**
   * 生成区间元素的 left/width 定位样式，适合低频变化。
   *
   * @param {number} start - 区间起始刻度值。
   * @param {number} end - 区间结束刻度值。
   * @returns {object} 可直接绑定到元素 style 的 left/width 样式。
   */
  rangeToStyle(start, end) {
    const range = this.normalizeRawRange(start, end)
    const startPercent = this.valueToPercent(range[0])
    const endPercent = this.valueToPercent(range[1])
    const left = Math.min(startPercent, endPercent)
    const width = Math.abs(endPercent - startPercent)

    return {
      left: `${left}%`,
      width: `${width}%`
    }
  },

  /**
   * 生成区间元素的 transform 定位层样式，适合高频实时变化。
   *
   * 内部 fill 使用 `--scale-gantt-range-scale` 表示实际区间宽度，标签使用 start/end offset 定位。
   *
   * @param {number} start - 区间起始刻度值。
   * @param {number} end - 区间结束刻度值。
   * @returns {object} 通过 transform 和 CSS 变量改变位置及宽度的样式。
   */
  rangeToTransformStyle(start, end) {
    const range = this.normalizeRawRange(start, end)
    const startPercent = this.valueToPercent(range[0])
    const endPercent = this.valueToPercent(range[1])
    const left = Math.min(startPercent, endPercent)
    const width = Math.abs(endPercent - startPercent)

    return {
      left: 0,
      width: '100%',
      transform: `translate3d(${left}%, 0, 0)`,
      '--scale-gantt-range-scale': `${width / 100}`,
      '--scale-gantt-range-width': `${width}%`,
      '--scale-gantt-range-start-offset': `${startPercent - left}%`,
      '--scale-gantt-range-end-offset': `${endPercent - left}%`
    }
  },

  /**
   * 根据区间锚点返回 start、end 或 center 对应的刻度值。
   *
   * @param {number} start - 区间起始刻度值。
   * @param {number} end - 区间结束刻度值。
   * @param {'start'|'center'|'end'} anchor - 锚点位置。
   * @returns {number} 锚点对应的刻度值。
   */
  rangeAnchorToValue(start, end, anchor = 'center') {
    if (anchor === 'start') {
      return this.clampValue(start)
    }

    if (anchor === 'end') {
      return this.clampValue(end)
    }

    const range = this.normalizeRange(start, end)

    return this.normalizePrecision((range[0] + range[1]) / 2)
  },

  /**
   * 根据区间锚点生成单点 transform 定位样式。
   *
   * @param {number} start - 区间起始刻度值。
   * @param {number} end - 区间结束刻度值。
   * @param {'start'|'center'|'end'} anchor - 锚点位置。
   * @returns {object} 单点 transform 定位层样式。
   */
  rangeAnchorToLayerTransformStyle(start, end, anchor = 'center') {
    return this.valueToLayerTransformStyle(this.rangeAnchorToValue(start, end, anchor))
  },

  /** 重置缩放范围到完整刻度范围。 */
  resetZoom() {
    this.visibleRange = [this.fullLowerBound, this.fullUpperBound]
  },

  /** 当前状态是否允许拖拽平移。 */
  canPan() {
    return this.wheelZoom && this.fullSpan > 0 && this.span > 0 && this.zoomState.zoom > 1
  },

  /**
   * 限制可视范围左边界，保证平移后仍在完整刻度范围内。
   *
   * @param {number} nextMin - 候选左边界。
   * @param {number} span - 当前可视范围跨度。
   * @returns {number} 被限制后的左边界。
   */
  clampRangeStart(nextMin, span) {
    const maxAllowedMin = this.fullUpperBound - span

    return clampNumber(nextMin, this.fullLowerBound, maxAllowedMin)
  },

  /**
   * 判断事件目标是否是交互元素，避免拖拽逻辑抢走按钮、输入框等控件事件。
   *
   * @param {EventTarget|null} target - 原生事件目标。
   * @returns {boolean} 是否是交互元素。
   */
  isInteractiveTarget(target) {
    if (!target || !target.closest) {
      return false
    }

    return Boolean(
      target.closest(
        'button, input, select, textarea, a, label, [role="button"], [contenteditable]'
      )
    )
  },

  /**
   * 根据目标缩放倍数和鼠标焦点计算新的可视范围。
   *
   * @param {number} nextZoom - 下一次缩放倍数。
   * @param {number} focusValue - 鼠标所在位置对应的刻度值。
   * @returns {[number, number]} 新的可视范围。
   */
  createNextVisibleRange(nextZoom, focusValue) {
    const nextSpan = this.fullSpan / nextZoom
    const focusRatio = (focusValue - this.lowerBound) / this.span
    const rawNextMin = focusValue - nextSpan * focusRatio
    const nextMin = this.clampRangeStart(rawNextMin, nextSpan)
    const nextMax = nextMin + nextSpan

    return [Number(nextMin.toFixed(this.precision)), Number(nextMax.toFixed(this.precision))]
  },

  /**
   * 处理组件上的鼠标滚轮缩放。
   *
   * @param {WheelEvent} event - 原生 wheel 事件。
   */
  handleWheelZoom(event) {
    if (!this.wheelZoom || this.fullSpan <= 0 || this.span <= 0) {
      return
    }

    const rootElement = this.$refs.rootRef

    if (!rootElement) {
      return
    }

    const rect = rootElement.getBoundingClientRect()

    if (rect.width <= 0) {
      return
    }

    event.preventDefault()

    const offsetX = event.clientX - rect.left
    // 视觉比例来自鼠标在容器中的横向位置，reverse 时再转换成逻辑比例。
    const visualRatio = clampNumber(offsetX / rect.width, 0, 1)
    const logicalRatio = this.reverse ? 1 - visualRatio : visualRatio
    const focusValue = this.lowerBound + this.span * logicalRatio
    const zoomDirection = event.deltaY < 0 ? 1 : -1
    const currentZoom = this.fullSpan / this.span
    const rawNextZoom =
      zoomDirection > 0
        ? currentZoom * (1 + this.resolvedZoomStep)
        : currentZoom / (1 + this.resolvedZoomStep)
    const nextZoom = clampNumber(rawNextZoom, this.resolvedMinZoom, this.resolvedMaxZoom)

    this.visibleRange = this.createNextVisibleRange(nextZoom, focusValue)
  },

  /**
   * 指针按下后开始拖拽平移。
   *
   * @param {PointerEvent} event - 原生 pointerdown 事件。
   */
  handlePointerDown(event) {
    if (!this.canPan() || event.button !== 0 || this.isInteractiveTarget(event.target)) {
      return
    }

    const rootElement = this.$refs.rootRef

    if (!rootElement) {
      return
    }

    const rect = rootElement.getBoundingClientRect()

    if (rect.width <= 0) {
      return
    }

    this.isPanning = true
    this.panStartClientX = event.clientX
    this.panStartRange = [this.lowerBound, this.upperBound]
    if (rootElement.setPointerCapture) {
      rootElement.setPointerCapture(event.pointerId)
    }
    event.preventDefault()
  },

  /**
   * 指针移动时根据拖拽距离更新可视范围。
   *
   * @param {PointerEvent} event - 原生 pointermove 事件。
   */
  handlePointerMove(event) {
    if (!this.isPanning) {
      return
    }

    const rootElement = this.$refs.rootRef

    if (!rootElement) {
      return
    }

    const rect = rootElement.getBoundingClientRect()

    if (rect.width <= 0) {
      return
    }

    const startMin = this.panStartRange[0]
    const startMax = this.panStartRange[1]
    const startSpan = startMax - startMin
    const visualDeltaRatio = (event.clientX - this.panStartClientX) / rect.width
    const logicalDirection = this.reverse ? 1 : -1
    const nextMin = this.clampRangeStart(
      startMin + visualDeltaRatio * startSpan * logicalDirection,
      startSpan
    )
    const nextMax = nextMin + startSpan

    this.visibleRange = [
      Number(nextMin.toFixed(this.precision)),
      Number(nextMax.toFixed(this.precision))
    ]
    event.preventDefault()
  },

  /**
   * 指针释放或取消后结束拖拽平移。
   *
   * @param {PointerEvent} event - 原生 pointerup/pointercancel/lostpointercapture 事件。
   */
  handlePointerEnd(event) {
    if (!this.isPanning) {
      return
    }

    this.isPanning = false
    const rootElement = this.$refs.rootRef
    if (
      rootElement &&
      rootElement.releasePointerCapture &&
      (!rootElement.hasPointerCapture || rootElement.hasPointerCapture(event.pointerId))
    ) {
      rootElement.releasePointerCapture(event.pointerId)
    }
  },

  /**
   * 格式化刻度标签。
   *
   * @param {object} tick - 当前刻度配置。
   * @param {number} value - 当前刻度值。
   * @returns {string} 用于渲染的刻度文本。
   */
  formatTickLabel(tick, value) {
    return typeof tick.formatter === 'function' ? tick.formatter(value) : String(value)
  }
}

/** ScaleGantt.vue 直接展开使用的 Vue2 Options 配置。 */
export const scaleGanttOptions = {
  props: scaleGanttProps,

  data() {
    return {
      visibleRange: [Math.min(this.min, this.max), Math.max(this.min, this.max)],
      isPanning: false,
      panStartClientX: 0,
      panStartRange: [Math.min(this.min, this.max), Math.max(this.min, this.max)]
    }
  },

  computed: scaleGanttComputed,
  watch: scaleGanttWatch,
  methods: scaleGanttMethods
}
