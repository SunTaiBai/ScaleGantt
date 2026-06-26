<!--
  ScaleGantt Vue2 容器组件。

  负责渲染内容区、底部刻度尺，并通过默认 slot 暴露坐标转换、缩放状态和重置方法。
  具体计算逻辑放在 scaleGanttOptions.js，避免这个 SFC 变成难维护的大文件。
-->

<template>
  <div
    ref="rootRef"
    class="scale-gantt"
    :class="{
      'scale-gantt--wheel-zoom': wheelZoom,
      'scale-gantt--panning': isPanning
    }"
    @wheel="handleWheelZoom"
    @pointerdown="handlePointerDown"
    @pointermove="handlePointerMove"
    @pointerup="handlePointerEnd"
    @pointercancel="handlePointerEnd"
    @lostpointercapture="handlePointerEnd"
  >
    <!-- 自由内容区：业务方的 bar、range、marker 都通过默认 slot 渲染在这里。 -->
    <div class="scale-gantt__content" :style="{ height: contentHeightValue }">
      <slot v-bind="slotProps"></slot>
    </div>

    <!-- 刻度尺区域：根据 ticks 配置渲染多级刻度线和标签。 -->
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

<script>
import { createScaleGanttProvider, scaleGanttOptions } from '../core/scaleGanttOptions'

export default {
  name: 'ScaleGantt',
  ...scaleGanttOptions,

  provide() {
    return createScaleGanttProvider(this)
  }
}
</script>
