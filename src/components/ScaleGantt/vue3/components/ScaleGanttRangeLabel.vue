<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties } from 'vue'
import type { ScaleGanttPointAlign, ScaleGanttRangeLabelProps } from '../types'
import { useScaleGantt } from '../composables/useScaleGantt'
import { toCssSize } from '../shared/utils'

const props = withDefaults(defineProps<ScaleGanttRangeLabelProps>(), {
  anchor: 'center',
  placement: 'top',
  align: 'center',
  offset: 4
})

const { rangeAnchorToLayerTransformStyle } = useScaleGantt()

function alignToTranslate(align: ScaleGanttPointAlign) {
  if (align === 'start') {
    return '0'
  }

  if (align === 'end') {
    return '-100%'
  }

  return '-50%'
}

const labelStyle = computed<CSSProperties>(
  () =>
    ({
      ...rangeAnchorToLayerTransformStyle(props.start, props.end, props.anchor),
      top:
        props.placement === 'top'
          ? `calc(${toCssSize(props.barTop)} - ${toCssSize(props.offset)})`
          : `calc(${toCssSize(props.barTop)} + ${toCssSize(props.barHeight)} + ${toCssSize(props.offset)})`,
      '--scale-gantt-label-x': alignToTranslate(props.align),
      '--scale-gantt-label-y': props.placement === 'top' ? '-100%' : '0'
    }) as CSSProperties
)
</script>

<template>
  <div class="scale-gantt-range-label" :style="labelStyle">
    <div class="scale-gantt-range-label__content">
      <slot></slot>
    </div>
  </div>
</template>

<style scoped>
.scale-gantt-range-label {
  position: absolute;
  left: 0;
  width: 100%;
  pointer-events: none;
  contain: layout paint;
  will-change: transform;
}

.scale-gantt-range-label__content {
  position: absolute;
  left: 0;
  display: inline-flex;
  white-space: nowrap;
  pointer-events: auto;
  transform: translate(var(--scale-gantt-label-x), var(--scale-gantt-label-y));
}
</style>
