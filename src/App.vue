<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import {
  ScaleGantt,
  ScaleGanttBar,
  ScaleGanttLayer,
  ScaleGanttPoint,
  ScaleGanttRange,
  type ScaleGanttTickConfig
} from '@/components/ScaleGantt'
// import {
//   ScaleGantt,
//   ScaleGanttBar,
//   ScaleGanttLayer,
//   ScaleGanttPoint,
//   ScaleGanttRange,
//   type ScaleGanttTickConfig
// } from '@/components/ScaleGantt/vue2'
const reverse = ref(false)
const realtimeTransform = ref(false)
const wheelZoom = ref(true)
const arrowPosition = ref(0)
let arrowTimer: number | undefined

/**
 * 格式化示例刻度文案。
 *
 * @param value - 当前刻度值。
 * @returns 展示在主刻度下方的文案。
 */
function formatTickLabel(value: number) {
  return `${value}`
}

const ticks: ScaleGanttTickConfig[] = [
  {
    step: 10,
    height: 20,
    label: true,
    formatter: formatTickLabel
  },
  { step: 5, height: 13 },
  { step: 1, height: 7 }
]

const bars = [
  { id: 1, name: '需求分析', start: 8, end: 28, top: 24 },
  { id: 2, name: '接口开发', start: 22, end: 55, top: 64 },
  { id: 3, name: '联调验证', start: 58, end: 84, top: 104 }
]

const highlightedRange = {
  start: 10,
  end: 72,
  top: 144,
  height: 8
}

onMounted(() => {
  arrowTimer = window.setInterval(() => {
    if (arrowPosition.value >= 100) {
      window.clearInterval(arrowTimer)
      arrowTimer = undefined
      return
    }

    arrowPosition.value += 1
  }, 1000)
})

onBeforeUnmount(() => {
  if (arrowTimer !== undefined) {
    window.clearInterval(arrowTimer)
  }
})
</script>

<template>
  <main class="demo-page">
    <section class="demo-panel">
      <div class="demo-header">
        <div>
          <h1>ScaleGantt 通用刻度甘特图</h1>
          <p>底部是可配置刻度尺，上方内容完全由使用方通过 slot 或 hook 自定义。</p>
        </div>

        <div class="demo-controls">
          <label class="demo-switch">
            <input v-model="reverse" type="checkbox" />
            反转刻度
          </label>

          <label class="demo-switch">
            <input v-model="realtimeTransform" type="checkbox" />
            高频 transform 模式
          </label>

          <label class="demo-switch">
            <input v-model="wheelZoom" type="checkbox" />
            滚轮缩放
          </label>
        </div>
      </div>

      <ScaleGantt
        :min="0"
        :max="170"
        :reverse="reverse"
        :ticks="ticks"
        :content-height="180"
        :wheel-zoom="wheelZoom"
        :max-zoom="12"
        :zoom-step="0.18"
      >
        <template
          #default="{ valueToLayerTransformStyle, visibleMin, visibleMax, zoom, resetZoom }"
        >
          <div v-if="wheelZoom" class="demo-zoom-status">
            可视范围 {{ visibleMin.toFixed(1) }} - {{ visibleMax.toFixed(1) }}，缩放
            {{ zoom.toFixed(2) }}x
            <button type="button" class="demo-reset-button" @click="resetZoom">重置</button>
          </div>

          <ScaleGanttBar
            v-for="bar in bars"
            :key="bar.id"
            :start="bar.start"
            :end="bar.end"
            :top="bar.top"
            :render-mode="realtimeTransform ? 'transform' : 'layout'"
          >
            <div class="scale-gantt-bar__content">
              {{ bar.name }} {{ bar.start }} - {{ bar.end }}
            </div>
          </ScaleGanttBar>

          <ScaleGanttRange
            :start="highlightedRange.start"
            :end="highlightedRange.end"
            :top="highlightedRange.top"
            :height="highlightedRange.height"
            :label-offset="8"
            :render-mode="realtimeTransform ? 'transform' : 'layout'"
            class="demo-range"
          >
            <template #top-start-label="{ value }">
              <span class="demo-range-label">{{ value }}</span>
            </template>

            <template #top-end-label="{ value }">
              <span class="demo-range-label">{{ value }}</span>
            </template>

            <template #fill>
              <div class="demo-range__fill"></div>
            </template>
          </ScaleGanttRange>

          <div class="demo-marker" :style="valueToLayerTransformStyle(50)">
            <span>里程碑 501</span>
          </div>

          <ScaleGanttPoint :value="36" :top="132" align-x="end" align-y="center">
            <div class="demo-point">
              <span class="demo-point__dot"></span>
              <span class="demo-point__text">节点 36</span>
            </div>
          </ScaleGanttPoint>

          <ScaleGanttLayer
            class="demo-arrow-marker"
            :style="valueToLayerTransformStyle(arrowPosition)"
          >
            <div class="demo-arrow-marker__label">{{ arrowPosition }}</div>
            <svg
              class="demo-arrow-marker__arrow"
              viewBox="0 0 64 36"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M2 18H48M36 6L58 18L36 30"
                fill="none"
                stroke="currentColor"
                stroke-width="8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </ScaleGanttLayer>
        </template>
      </ScaleGantt>

      <pre v-pre class="demo-code">
&lt;ScaleGantt :min="0" :max="100" :reverse="reverse" :ticks="ticks" wheel-zoom&gt;
  &lt;template #default="{ valueToLayerTransformStyle, resetZoom }"&gt;
    &lt;ScaleGanttBar :start="20" :end="60" render-mode="layout"&gt;20 - 60&lt;/ScaleGanttBar&gt;
    &lt;ScaleGanttRange :start="10" :end="72" :top="144" :height="8" :label-offset="8" render-mode="layout"&gt;
      &lt;template #top-start-label="{ value }"&gt;{{ value }}&lt;/template&gt;
      &lt;template #top-end-label="{ value }"&gt;{{ value }}&lt;/template&gt;
      &lt;template #fill&gt;&lt;div class="custom-fill" /&gt;&lt;/template&gt;
    &lt;/ScaleGanttRange&gt;

    &lt;div :style="valueToLayerTransformStyle(50)"&gt;marker&lt;/div&gt;
  &lt;/template&gt;
&lt;/ScaleGantt&gt;</pre
      >
    </section>
  </main>
</template>

<style scoped>
.scale-gantt-bar__content {
  width: 100%;
  height: 100%;
  background: red;
  border-radius: 999px;
}
.demo-page {
  min-height: 100%;
  padding: 32px;
}

.demo-panel {
  max-width: 1100px;
  margin: 0 auto;
}

.demo-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 18px;
}

.demo-header h1 {
  margin: 0;
  color: rgb(15 23 42);
  font-size: 24px;
  line-height: 1.25;
}

.demo-header p {
  margin: 8px 0 0;
  color: rgb(71 85 105);
  font-size: 14px;
}

.demo-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 12px;
}

.demo-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: rgb(51 65 85);
  font-size: 14px;
  white-space: nowrap;
}

.demo-zoom-status {
  position: absolute;
  top: 8px;
  right: 10px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border-radius: 4px;
  background: rgb(255 255 255 / 92%);
  padding: 4px 6px;
  color: rgb(51 65 85);
  font-size: 12px;
  line-height: 1;
  pointer-events: auto;
}

.demo-reset-button {
  border: 1px solid rgb(203 213 225);
  border-radius: 4px;
  background: rgb(248 250 252);
  padding: 2px 6px;
  color: rgb(51 65 85);
  font-size: 12px;
  line-height: 1.2;
  cursor: pointer;
}

.demo-marker {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  pointer-events: none;
  contain: layout paint;
  will-change: transform;
}

.demo-marker::before {
  position: absolute;
  top: 0;
  bottom: 0;
  left: -1px;
  width: 2px;
  content: '';
  background: rgb(220 38 38);
}

.demo-marker span {
  position: absolute;
  top: 8px;
  left: 8px;
  border-radius: 4px;
  background: rgb(254 242 242);
  padding: 4px 6px;
  color: rgb(185 28 28);
  font-size: 12px;
  white-space: nowrap;
}

.demo-point {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 999px;
  background: rgb(236 253 245);
  padding: 4px 8px;
  color: rgb(4 120 87);
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  box-shadow: 0 6px 14px rgb(15 23 42 / 12%);
}

.demo-point__dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: rgb(16 185 129);
}

.demo-arrow-marker {
  z-index: 5;
}

.demo-arrow-marker__label {
  position: absolute;
  top: calc(100% - 74px);
  left: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  border-radius: 4px;
  background: rgb(224 242 254);
  padding: 4px 8px;
  color: rgb(3 105 161);
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  transform: translateX(-56px);
}

.demo-arrow-marker__arrow {
  position: absolute;
  top: calc(100% - 46px);
  left: 0;
  width: 56px;
  height: 32px;
  color: rgb(2 132 199);
  overflow: visible;
  transform: translateX(-56px);
}

.demo-range {
  border-radius: 999px;
}

.demo-range__fill {
  width: 100%;
  height: 100%;
  border-radius: 999px;
  background: repeating-linear-gradient(
    90deg,
    rgb(99 102 241),
    rgb(99 102 241) 8px,
    rgb(199 210 254) 8px,
    rgb(199 210 254) 14px
  );
}

.demo-range-label {
  border-radius: 4px;
  background: rgb(255 251 235);
  padding: 3px 6px;
  color: rgb(146 64 14);
  font-size: 12px;
  line-height: 1;
}

.demo-code {
  margin: 20px 0 0;
  overflow-x: auto;
  border: 1px solid rgb(203 213 225);
  border-radius: 8px;
  background: rgb(15 23 42);
  padding: 16px;
  color: rgb(226 232 240);
  font-size: 13px;
  line-height: 1.6;
}
</style>
