<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties } from 'vue'
import type { ScaleGanttPointAlign, ScaleGanttPointProps } from '../types'
import { useScaleGantt } from '../composables/useScaleGantt'
import { toCssSize } from '../shared/utils'

const props = withDefaults(defineProps<ScaleGanttPointProps>(), {
  top: 0,
  alignX: 'center',
  alignY: 'center'
})

const { valueToLayerTransformStyle } = useScaleGantt()

/**
 * 把点内容对齐方式转换为 CSS translate 值。
 *
 * @param align - start 表示不偏移，center 表示居中，end 表示反向偏移完整尺寸。
 * @returns 可直接写入 CSS 变量的 translate 值。
 */
function alignToTranslate(align: ScaleGanttPointAlign) {
  if (align === 'start') {
    return '0'
  }

  if (align === 'end') {
    return '-100%'
  }

  return '-50%'
}

const pointStyle = computed<CSSProperties>(
  () =>
    ({
      ...valueToLayerTransformStyle(props.value),
      top: toCssSize(props.top),
      '--scale-gantt-point-x': alignToTranslate(props.alignX),
      '--scale-gantt-point-y': alignToTranslate(props.alignY)
    }) as CSSProperties
)
</script>

<template>
  <div class="scale-gantt-point" :style="pointStyle">
    <div class="scale-gantt-point__content">
      <slot :value="value"></slot>
    </div>
  </div>
</template>

<style scoped>
.scale-gantt-point {
  position: absolute;
  left: 0;
  width: 100%;
  overflow: visible;
  pointer-events: none;
  will-change: transform;
}

.scale-gantt-point__content {
  position: absolute;
  left: 0;
  display: inline-flex;
  white-space: nowrap;
  pointer-events: auto;
  /* 使用 alignX/alignY 写入的变量计算内容相对刻度点的偏移。 */
  transform: translate(var(--scale-gantt-point-x), var(--scale-gantt-point-y));
}
</style>
