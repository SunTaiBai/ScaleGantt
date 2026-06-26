<!--
  ScaleGanttBar Vue2 区间包裹组件。

  这是 ScaleGanttRange 的轻量封装，只负责 bar 的定位结构和默认 slot。
  不提供颜色、圆角、阴影等业务外观，使用方在默认 slot 中自行渲染。
-->

<template>
  <ScaleGanttRange
    class="scale-gantt-bar"
    :start="start"
    :end="end"
    :top="top"
    :height="height"
    :render-mode="renderMode"
  >
    <!-- 这一层只提供 100% 宽高容器，保证使用方 slot 子元素可以撑满 bar。 -->
    <div class="scale-gantt-bar__content">
      <slot>{{ start }} - {{ end }}</slot>
    </div>
  </ScaleGanttRange>
</template>

<script>
import { scaleGanttBarProps } from '../core/props'
import ScaleGanttRange from './ScaleGanttRange.vue'

export default {
  name: 'ScaleGanttBar',

  components: {
    ScaleGanttRange
  },

  props: scaleGanttBarProps
}
</script>
