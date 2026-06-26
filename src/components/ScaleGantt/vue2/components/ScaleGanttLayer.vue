<!--
  ScaleGanttLayer Vue2 单点定位包裹组件。

  组件只提供 `.scale-gantt-layer` 这层必要定位结构。
  使用方通过 valueToLayerTransformStyle、rangeAnchorToLayerTransformStyle 等方法传入 style，
  再用自己的 class 控制实际内容样式和 z-index。
-->

<template>
  <div class="scale-gantt-layer">
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: 'ScaleGanttLayer'
}
</script>
