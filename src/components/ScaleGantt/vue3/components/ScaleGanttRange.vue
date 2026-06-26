<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties } from 'vue'
import type { ScaleGanttRangeProps } from '../types'
import { useScaleGantt } from '../composables/useScaleGantt'
import { toCssSize } from '../shared/utils'

const props = withDefaults(defineProps<ScaleGanttRangeProps>(), {
  top: 0,
  height: 24,
  labelOffset: 8,
  renderMode: 'layout'
})

const slots = defineSlots<{
  fill?: () => unknown
  default?: () => unknown
  'top-start-label'?: (props: { value: number }) => unknown
  'top-end-label'?: (props: { value: number }) => unknown
  'bottom-start-label'?: (props: { value: number }) => unknown
  'bottom-end-label'?: (props: { value: number }) => unknown
}>()

const { rangeToStyle, rangeToTransformStyle } = useScaleGantt()

const rangeStyle = computed<CSSProperties>(
  () =>
    ({
      ...(props.renderMode === 'transform'
        ? rangeToTransformStyle(props.start, props.end)
        : rangeToStyle(props.start, props.end)),
      top: toCssSize(props.top),
      height: toCssSize(props.height),
      '--scale-gantt-range-label-offset': toCssSize(props.labelOffset)
    }) as CSSProperties
)
</script>

<template>
  <div class="scale-gantt-range" :class="`scale-gantt-range--${renderMode}`" :style="rangeStyle">
    <div
      v-if="slots['top-start-label']"
      class="scale-gantt-range__label scale-gantt-range__label--top scale-gantt-range__label--start"
    >
      <slot name="top-start-label" :value="start"></slot>
    </div>
    <div
      v-if="slots['top-end-label']"
      class="scale-gantt-range__label scale-gantt-range__label--top scale-gantt-range__label--end"
    >
      <slot name="top-end-label" :value="end"></slot>
    </div>
    <div
      v-if="slots['bottom-start-label']"
      class="scale-gantt-range__label scale-gantt-range__label--bottom scale-gantt-range__label--start"
    >
      <slot name="bottom-start-label" :value="start"></slot>
    </div>
    <div
      v-if="slots['bottom-end-label']"
      class="scale-gantt-range__label scale-gantt-range__label--bottom scale-gantt-range__label--end"
    >
      <slot name="bottom-end-label" :value="end"></slot>
    </div>

    <div class="scale-gantt-range__fill">
      <slot name="fill"></slot>
    </div>
    <div class="scale-gantt-range__content">
      <slot></slot>
    </div>
  </div>
</template>

<style scoped>
.scale-gantt-range {
  position: absolute;
  overflow: visible;
  pointer-events: none;
}

.scale-gantt-range--transform {
  width: 100%;
  transform-origin: left center;
  will-change: transform;
}

.scale-gantt-range__fill {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  min-width: 2px;
  border-radius: inherit;
  overflow: hidden;
}

.scale-gantt-range--transform .scale-gantt-range__fill {
  /* transform 模式用缩放比例计算区间宽度，减少高频更新时的 layout 成本。 */
  transform: scaleX(var(--scale-gantt-range-scale));
  /* 保证 scaleX() 从区间左侧开始计算。 */
  transform-origin: left center;
  will-change: transform;
}

.scale-gantt-range__content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  box-sizing: border-box;
  pointer-events: auto;
}

.scale-gantt-range--transform .scale-gantt-range__content {
  /* transform 模式下内容最大宽度来自 rangeToTransformStyle 写入的区间宽度变量。 */
  max-width: var(--scale-gantt-range-width);
}

.scale-gantt-range__label {
  position: absolute;
  z-index: 2;
  display: inline-flex;
  white-space: nowrap;
  pointer-events: auto;
}

.scale-gantt-range__label--top {
  /* 用 labelOffset 变量计算上方标签距离 bar 顶部的位置。 */
  top: calc(0px - var(--scale-gantt-range-label-offset));
  /* X 轴居中到刻度位置，Y 轴上移自身高度，形成 bar 上方标签。 */
  transform: translate(-50%, -100%);
}

.scale-gantt-range__label--bottom {
  /* 用 bar 高度 100% 加 labelOffset 变量计算下方标签位置。 */
  top: calc(100% + var(--scale-gantt-range-label-offset));
  /* X 轴居中到刻度位置。 */
  transform: translateX(-50%);
}

.scale-gantt-range__label--start {
  left: 0;
}

.scale-gantt-range__label--end {
  left: 100%;
}

.scale-gantt-range--transform .scale-gantt-range__label--start {
  /* transform 模式下 start 位置由 rangeToTransformStyle 计算。 */
  left: var(--scale-gantt-range-start-offset);
}

.scale-gantt-range--transform .scale-gantt-range__label--end {
  /* transform 模式下 end 位置由 rangeToTransformStyle 计算。 */
  left: var(--scale-gantt-range-end-offset);
}
</style>
