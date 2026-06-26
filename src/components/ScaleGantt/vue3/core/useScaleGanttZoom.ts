import { computed, ref, watch } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import type {
  ScaleGanttInteractionEvent,
  ScaleGanttInteractionType,
  ScaleGanttResolvedProps,
  ScaleGanttZoomState
} from '../types'

export type ScaleGanttZoomContext = {
  /** 当前可视范围的最小刻度值。 */
  visibleLowerBound: ComputedRef<number>
  /** 当前可视范围的最大刻度值。 */
  visibleUpperBound: ComputedRef<number>
  /** 当前缩放状态。 */
  zoomState: ComputedRef<ScaleGanttZoomState>
  /** 是否正在拖拽平移。 */
  isPanning: Ref<boolean>
  /** 鼠标滚轮缩放事件处理函数。 */
  handleWheelZoom: (event: WheelEvent) => void
  /** 指针按下后开始拖拽平移。 */
  handlePointerDown: (event: PointerEvent) => void
  /** 指针移动时更新拖拽平移范围。 */
  handlePointerMove: (event: PointerEvent) => void
  /** 指针释放或取消后结束拖拽平移。 */
  handlePointerEnd: (event: PointerEvent) => void
  /** 重置缩放范围。 */
  resetZoom: () => void
}

/**
 * 把数值限制在指定范围内。
 *
 * @param value - 需要限制的数值。
 * @param min - 允许的最小值。
 * @param max - 允许的最大值。
 * @returns 被限制在 min 和 max 之间的数值。
 */
function clampNumber(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

/**
 * 创建刻度尺滚轮缩放状态和事件处理函数。
 *
 * @param props - 已经应用默认值后的 ScaleGantt 入参。
 * @param rootRef - ScaleGantt 根元素引用，用于读取鼠标在组件内的横向位置。
 * @returns 可视范围、缩放状态、滚轮处理函数和重置函数。
 */
export function useScaleGanttZoom(
  props: ScaleGanttResolvedProps,
  rootRef: Ref<HTMLElement | null>,
  onInteraction?: (event: ScaleGanttInteractionEvent) => void
): ScaleGanttZoomContext {
  const visibleRange = ref<[number, number]>([
    Math.min(props.min, props.max),
    Math.max(props.min, props.max)
  ])

  const fullLowerBound = computed(() => Math.min(props.min, props.max))
  const fullUpperBound = computed(() => Math.max(props.min, props.max))
  const fullSpan = computed(() => fullUpperBound.value - fullLowerBound.value)

  const minZoom = computed(() => Math.max(1, props.minZoom))
  const maxZoom = computed(() => Math.max(minZoom.value, props.maxZoom))
  const zoomStep = computed(() => Math.max(0.01, props.zoomStep))

  const visibleLowerBound = computed(() => visibleRange.value[0])
  const visibleUpperBound = computed(() => visibleRange.value[1])
  const visibleSpan = computed(() => visibleUpperBound.value - visibleLowerBound.value)
  const isPanning = ref(false)
  const panStartClientX = ref(0)
  const panStartRange = ref<[number, number]>([visibleRange.value[0], visibleRange.value[1]])

  const zoomState = computed<ScaleGanttZoomState>(() => {
    if (fullSpan.value <= 0 || visibleSpan.value <= 0) {
      return {
        min: visibleLowerBound.value,
        max: visibleUpperBound.value,
        zoom: 1
      }
    }

    return {
      min: visibleLowerBound.value,
      max: visibleUpperBound.value,
      zoom: Number((fullSpan.value / visibleSpan.value).toFixed(props.precision))
    }
  })

  /**
   * 重置缩放范围到完整刻度范围。
   *
   * @returns void。
   */
  function resetZoom() {
    visibleRange.value = [fullLowerBound.value, fullUpperBound.value]
  }

  function canPan() {
    return (
      props.wheelZoom && fullSpan.value > 0 && visibleSpan.value > 0 && zoomState.value.zoom > 1
    )
  }

  function clampRangeStart(nextMin: number, span: number) {
    const maxAllowedMin = fullUpperBound.value - span

    return clampNumber(nextMin, fullLowerBound.value, maxAllowedMin)
  }

  function isInteractiveTarget(target: EventTarget | null) {
    if (!(target instanceof Element)) {
      return false
    }

    return Boolean(
      target.closest(
        'button, input, select, textarea, a, label, [role="button"], [contenteditable]'
      )
    )
  }

  /**
   * 根据目标缩放倍数和鼠标焦点计算新的可视范围。
   *
   * @param nextZoom - 下一次缩放倍数。
   * @param focusValue - 鼠标所在位置对应的刻度值。
   * @returns 新的可视范围。
   */
  function createNextVisibleRange(nextZoom: number, focusValue: number): [number, number] {
    // 完整范围除以缩放倍数，得到下一次可视范围长度。
    const nextSpan = fullSpan.value / nextZoom
    // 鼠标焦点在当前可视范围内的相对比例，用于缩放后保持焦点不漂移。
    const focusRatio = (focusValue - visibleLowerBound.value) / visibleSpan.value
    // 根据焦点比例反推下一次可视范围左边界。
    const rawNextMin = focusValue - nextSpan * focusRatio
    // 完整范围右边界减去下一次范围长度，得到左边界允许的最大值。
    const maxAllowedMin = fullUpperBound.value - nextSpan
    // 把下一次左边界限制在完整刻度范围内。
    const nextMin = clampNumber(rawNextMin, fullLowerBound.value, maxAllowedMin)
    // 左边界加可视范围长度，得到下一次右边界。
    const nextMax = nextMin + nextSpan

    return [Number(nextMin.toFixed(props.precision)), Number(nextMax.toFixed(props.precision))]
  }

  function emitInteraction(type: ScaleGanttInteractionType, range: [number, number]) {
    if (!onInteraction || fullSpan.value <= 0) {
      return
    }

    const [visibleMin, visibleMax] = range
    const span = visibleMax - visibleMin

    // 事件里直接带上最新可视范围和缩放倍数，业务侧不需要再反查组件内部状态。
    onInteraction({
      type,
      visibleMin,
      visibleMax,
      zoom: span > 0 ? Number((fullSpan.value / span).toFixed(props.precision)) : 1
    })
  }

  /**
   * 处理组件上的鼠标滚轮缩放。
   *
   * @param event - 原生 wheel 事件。
   * @returns void。
   */
  function handleWheelZoom(event: WheelEvent) {
    if (!props.wheelZoom || fullSpan.value <= 0 || visibleSpan.value <= 0) {
      return
    }

    const rootElement = rootRef.value

    if (!rootElement) {
      return
    }

    const rect = rootElement.getBoundingClientRect()

    if (rect.width <= 0) {
      return
    }

    event.preventDefault()

    // 鼠标距离组件左侧的像素值，用于计算光标所在比例。
    const offsetX = event.clientX - rect.left
    // 把鼠标横向位置限制在组件宽度内，避免边界外滚动导致焦点越界。
    const visualRatio = clampNumber(offsetX / rect.width, 0, 1)
    // reverse 模式下视觉左侧对应较大值，所以需要反转比例。
    const logicalRatio = props.reverse ? 1 - visualRatio : visualRatio
    // 当前可视范围左边界加上比例对应的长度，得到鼠标所在刻度值。
    const focusValue = visibleLowerBound.value + visibleSpan.value * logicalRatio
    // deltaY 小于 0 表示向上滚动，按约定执行放大。
    const zoomDirection = event.deltaY < 0 ? 1 : -1
    // 当前完整范围除以可视范围，得到当前缩放倍数。
    const currentZoom = fullSpan.value / visibleSpan.value
    // 向上滚动乘以增长系数，向下滚动除以增长系数。
    const rawNextZoom =
      zoomDirection > 0 ? currentZoom * (1 + zoomStep.value) : currentZoom / (1 + zoomStep.value)
    // 把目标缩放倍数限制在用户配置范围内。
    const nextZoom = clampNumber(rawNextZoom, minZoom.value, maxZoom.value)

    const nextRange = createNextVisibleRange(nextZoom, focusValue)

    visibleRange.value = nextRange
    // 只在用户真的完成一次滚轮缩放后通知外部暂停/恢复实时数据更新。
    emitInteraction('zoom', nextRange)
  }

  /**
   * @description: 处理指针按下事件，用于平移操作。
   * @param {PointerEvent} event
   * @return void
   */
  function handlePointerDown(event: PointerEvent) {
    if (!canPan() || event.button !== 0 || isInteractiveTarget(event.target)) {
      return
    }

    const rootElement = rootRef.value

    if (!rootElement) {
      return
    }

    const rect = rootElement.getBoundingClientRect()

    if (rect.width <= 0) {
      return
    }

    isPanning.value = true
    panStartClientX.value = event.clientX
    panStartRange.value = [visibleLowerBound.value, visibleUpperBound.value]
    rootElement.setPointerCapture?.(event.pointerId)
    event.preventDefault()
  }

  function handlePointerMove(event: PointerEvent) {
    if (!isPanning.value) {
      return
    }

    const rootElement = rootRef.value

    if (!rootElement) {
      return
    }

    const rect = rootElement.getBoundingClientRect()

    if (rect.width <= 0) {
      return
    }

    const [startMin, startMax] = panStartRange.value
    const startSpan = startMax - startMin
    const visualDeltaRatio = (event.clientX - panStartClientX.value) / rect.width
    const logicalDirection = props.reverse ? 1 : -1
    const nextMin = clampRangeStart(
      startMin + visualDeltaRatio * startSpan * logicalDirection,
      startSpan
    )
    const nextMax = nextMin + startSpan

    const nextRange: [number, number] = [
      Number(nextMin.toFixed(props.precision)),
      Number(nextMax.toFixed(props.precision))
    ]
    visibleRange.value = nextRange
    // 拖拽平移过程中每次可视范围变化都通知外部，节流/防抖恢复由业务侧控制。
    emitInteraction('pan', nextRange)
    event.preventDefault()
  }

  function handlePointerEnd(event: PointerEvent) {
    if (!isPanning.value) {
      return
    }

    isPanning.value = false
    rootRef.value?.releasePointerCapture?.(event.pointerId)
  }

  watch([fullLowerBound, fullUpperBound], resetZoom)
  watch(
    () => props.wheelZoom,
    (enabled) => {
      if (!enabled) {
        // 关闭滚轮缩放时恢复完整范围，避免组件停留在放大后的局部视图。
        isPanning.value = false
        resetZoom()
      }
    }
  )

  return {
    visibleLowerBound,
    visibleUpperBound,
    zoomState,
    isPanning,
    handleWheelZoom,
    handlePointerDown,
    handlePointerMove,
    handlePointerEnd,
    resetZoom
  }
}
