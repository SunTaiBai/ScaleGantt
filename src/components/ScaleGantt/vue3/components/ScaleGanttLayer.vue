<script setup lang="ts">
import { computed, inject, useAttrs } from 'vue'
import { scaleGanttLayerHostKey } from '../types'

defineOptions({
  inheritAttrs: false
})

const attrs = useAttrs()
const layerHostRef = inject(scaleGanttLayerHostKey, null)
const teleportTarget = computed(() => layerHostRef?.value ?? null)
</script>

<template>
  <Teleport v-if="teleportTarget" :to="teleportTarget">
    <div v-bind="attrs" class="scale-gantt-layer">
      <slot></slot>
    </div>
  </Teleport>

  <div v-else v-bind="attrs" class="scale-gantt-layer">
    <slot></slot>
  </div>
</template>

<style scoped>
.scale-gantt-layer {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  overflow: visible;
  pointer-events: none;
  will-change: transform;
}
</style>
