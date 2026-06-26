<!--
 * @Description: 
 * @Author: sgj
 * @Date: 2026-06-11 19:29:13
 * @LastEditTime: 2026-06-14 13:46:23
-->
<script setup lang="ts">
import ScaleGanttRange from './ScaleGanttRange.vue'
import type { ScaleGanttBarProps } from '../types'

withDefaults(defineProps<ScaleGanttBarProps>(), {
  top: 24,
  height: 28,
  renderMode: 'layout'
})
</script>

<template>
  <ScaleGanttRange
    class="scale-gantt-bar"
    :start="start"
    :end="end"
    :top="top"
    :height="height"
    :render-mode="renderMode"
  >
    <div class="scale-gantt-bar__content">
      <slot>{{ start }} - {{ end }}</slot>
    </div>
  </ScaleGanttRange>
</template>

<style scoped>
.scale-gantt-bar__content {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  min-width: 0;
  overflow: hidden;
  box-sizing: border-box;
}
</style>
