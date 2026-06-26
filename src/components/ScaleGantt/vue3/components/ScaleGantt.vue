<script setup lang="ts">
import { provide, ref } from 'vue'
import {
  scaleGanttKey,
  scaleGanttLayerHostKey,
  type ScaleGanttInteractionEvent,
  type ScaleGanttProps
} from '../types'
import { DEFAULT_SCALE_GANTT_TICKS, useScaleGanttModel } from '../core/useScaleGanttModel'
import { useScaleGanttZoom } from '../core/useScaleGanttZoom'

const props = withDefaults(defineProps<ScaleGanttProps>(), {
  reverse: false,
  ticks: () => DEFAULT_SCALE_GANTT_TICKS,
  contentHeight: 180,
  rulerHeight: 44,
  precision: 6,
  wheelZoom: false,
  minZoom: 1,
  maxZoom: 8,
  zoomStep: 0.15
})

const emit = defineEmits<{
  interaction: [event: ScaleGanttInteractionEvent]
}>()

const rootRef = ref<HTMLElement | null>(null)
const layerHostRef = ref<HTMLElement | null>(null)
// 缩放/拖拽发生可视范围变化后，向外抛出交互事件，方便业务侧暂停实时刷新。
const zoomContext = useScaleGanttZoom(props, rootRef, (event) => emit('interaction', event))
const { contentHeightValue, rulerHeightValue, renderedTicks, slotProps, context } =
  useScaleGanttModel(props, zoomContext)

provide(scaleGanttKey, context)
provide(scaleGanttLayerHostKey, layerHostRef)
</script>

<template>
  <div
    ref="rootRef"
    class="scale-gantt"
    :class="{
      'scale-gantt--wheel-zoom': wheelZoom,
      'scale-gantt--panning': zoomContext.isPanning.value
    }"
    @wheel="zoomContext.handleWheelZoom"
    @pointerdown="zoomContext.handlePointerDown"
    @pointermove="zoomContext.handlePointerMove"
    @pointerup="zoomContext.handlePointerEnd"
    @pointercancel="zoomContext.handlePointerEnd"
    @lostpointercapture="zoomContext.handlePointerEnd"
  >
    <div class="scale-gantt__content" :style="{ height: contentHeightValue }">
      <slot v-bind="slotProps"></slot>
    </div>

    <div
      ref="layerHostRef"
      class="scale-gantt__layer-host"
      :style="{ height: contentHeightValue }"
    ></div>

    <div class="scale-gantt__ruler" :style="{ height: rulerHeightValue }">
      <div
        v-for="tick in renderedTicks"
        :key="tick.key"
        class="scale-gantt__tick"
        :class="[tick.className, `scale-gantt__tick--level-${tick.levelIndex}`]"
        :style="{ left: `${tick.percent}%`, height: `${tick.height}px` }"
      >
        <span v-if="tick.label" class="scale-gantt__label">{{ tick.label }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scale-gantt {
  --scale-gantt-side-padding: 16px;
  position: relative;
  width: 100%;
  min-width: 0;
  border: 1px solid rgb(203 213 225);
  border-radius: 8px;
  background: rgb(255 255 255);
  overflow: hidden;
}

.scale-gantt--wheel-zoom {
  cursor: zoom-in;
}

.scale-gantt--wheel-zoom:active,
.scale-gantt--panning {
  cursor: grabbing;
}

.scale-gantt__content {
  position: relative;
  margin: 0 var(--scale-gantt-side-padding);
  min-height: 0;
  overflow: hidden;
  contain: layout paint;
  border-bottom: 1px solid rgb(226 232 240);
  background: linear-gradient(90deg, rgb(248 250 252) 1px, transparent 1px) 0 0 / 10% 100%;
}

.scale-gantt__layer-host {
  position: absolute;
  top: 0;
  right: var(--scale-gantt-side-padding);
  left: var(--scale-gantt-side-padding);
  z-index: 2;
  overflow: visible;
  pointer-events: none;
}

.scale-gantt__ruler {
  position: relative;
  margin: 0 var(--scale-gantt-side-padding);
  z-index: 1;
  overflow: visible;
  background: rgb(248 250 252);
}

.scale-gantt__ruler::before {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 1px;
  content: '';
  background: rgb(148 163 184);
}

.scale-gantt__tick {
  position: absolute;
  top: 0;
  width: 1px;
  background: rgb(71 85 105);
  transform: translateX(-0.5px);
}

.scale-gantt__tick--level-1 {
  background: rgb(100 116 139);
}

.scale-gantt__tick--level-2,
.scale-gantt__tick--level-3,
.scale-gantt__tick--level-4 {
  background: rgb(148 163 184);
}

.scale-gantt__label {
  position: absolute;
  top: calc(100% + 4px);
  left: 50%;
  color: rgb(71 85 105);
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
  transform: translateX(-50%);
}
</style>
