# ScaleGantt

`ScaleGantt` 是一个“只负责刻度、坐标换算和交互”的时间轴/刻度尺容器。
它不内置业务外观，`bar`、`range`、`marker`、`label` 都由使用方通过 slot 自己渲染。

默认入口导出的是 Vue 3 版本：

```ts
import { ScaleGantt, ScaleGanttBar } from '@/components/ScaleGantt'
```

Vue 2 版本使用独立入口：

```js
import { ScaleGantt, ScaleGanttBar } from '@/components/ScaleGantt/vue2'
import '@/components/ScaleGantt/vue2/styles.css'
```

## 目录结构

```text
ScaleGantt/
  index.ts
  README.md
  vue3/
    index.ts
    types.ts
    components/
    composables/
    core/
    shared/
  vue2/
    index.js
    README.md
    styles.css
    components/
    core/
```

## 组件能力

两套版本当前已对齐以下能力：

- 多级刻度配置：`ticks`
- 反向坐标：`reverse`
- 滚轮缩放：`wheelZoom`
- 放大后拖拽平移
- `layout` / `transform` 两种区间渲染模式
- `ScaleGanttBar`
- `ScaleGanttRange`
- `ScaleGanttPoint`
- `ScaleGanttLayer`
- `ScaleGanttRangeLabel`
- `valueToPercent`
- `valueToStyle`
- `valueToLayerTransformStyle`
- `rangeToStyle`
- `rangeToTransformStyle`
- `rangeAnchorToValue`
- `rangeAnchorToLayerTransformStyle`
- `clampValue`
- `normalizeRange`
- `visibleMin` / `visibleMax` / `zoom`
- `resetZoom`

## Vue 3 用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  ScaleGantt,
  ScaleGanttBar,
  ScaleGanttLayer,
  ScaleGanttPoint,
  ScaleGanttRange,
  ScaleGanttRangeLabel,
  type ScaleGanttTickConfig
} from '@/components/ScaleGantt'

const reverse = ref(false)
const realtimeTransform = ref(false)

const ticks: ScaleGanttTickConfig[] = [
  { step: 10, height: 20, label: true },
  { step: 5, height: 13 },
  { step: 1, height: 7 }
]
</script>

<template>
  <ScaleGantt
    :min="0"
    :max="100"
    :reverse="reverse"
    :ticks="ticks"
    wheel-zoom
  >
    <template #default="{ valueToLayerTransformStyle, visibleMin, visibleMax, zoom, resetZoom }">
      <div class="zoom-status">
        {{ visibleMin.toFixed(1) }} - {{ visibleMax.toFixed(1) }} / {{ zoom.toFixed(2) }}x
        <button type="button" @click="resetZoom">重置</button>
      </div>

      <ScaleGanttBar
        :start="20"
        :end="60"
        :top="24"
        :height="28"
        :render-mode="realtimeTransform ? 'transform' : 'layout'"
      >
        <div class="task-bar">任务 20 - 60</div>
      </ScaleGanttBar>

      <ScaleGanttRange
        :start="10"
        :end="72"
        :top="84"
        :height="8"
        :label-offset="8"
      >
        <template #fill>
          <div class="range-fill"></div>
        </template>
      </ScaleGanttRange>

      <ScaleGanttRangeLabel
        :start="10"
        :end="72"
        :bar-top="84"
        :bar-height="8"
        placement="top"
      >
        <span class="range-label">10 - 72</span>
      </ScaleGanttRangeLabel>

      <ScaleGanttPoint :value="36" :top="132">
        <div class="point">节点 36</div>
      </ScaleGanttPoint>

      <ScaleGanttLayer :style="valueToLayerTransformStyle(50)" class="marker-layer">
        <div class="marker">50</div>
      </ScaleGanttLayer>
    </template>
  </ScaleGantt>
</template>
```

## Props

### ScaleGantt

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `min` | `number` | 必填 | 刻度最小值，内部兼容 `min > max` |
| `max` | `number` | 必填 | 刻度最大值，内部兼容 `min > max` |
| `reverse` | `boolean` | `false` | 是否反向坐标 |
| `ticks` | `ScaleGanttTickConfig[]` | `10 / 5 / 1` | 多级刻度配置 |
| `contentHeight` | `number \| string` | `180` | 内容区高度 |
| `rulerHeight` | `number \| string` | `44` | 底部刻度尺高度 |
| `precision` | `number` | `6` | 浮点精度 |
| `wheelZoom` | `boolean` | `false` | 是否开启滚轮缩放和拖拽平移 |
| `minZoom` | `number` | `1` | 最小缩放倍数 |
| `maxZoom` | `number` | `8` | 最大缩放倍数 |
| `zoomStep` | `number` | `0.15` | 每次滚轮缩放比例 |

### ScaleGanttBar

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `start` | `number` | 必填 | 起始刻度 |
| `end` | `number` | 必填 | 结束刻度 |
| `top` | `number \| string` | `24` | 距离内容区顶部的位置 |
| `height` | `number \| string` | `28` | 高度 |
| `renderMode` | `'layout' \| 'transform'` | `'layout'` | 渲染模式 |

### ScaleGanttRange

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `start` | `number` | 必填 | 起始刻度 |
| `end` | `number` | 必填 | 结束刻度 |
| `top` | `number \| string` | `0` | 距离内容区顶部的位置 |
| `height` | `number \| string` | `24` | 高度 |
| `labelOffset` | `number \| string` | `8` | 内置起止标签和区间的间距 |
| `renderMode` | `'layout' \| 'transform'` | `'layout'` | 渲染模式 |

### ScaleGanttPoint

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | 必填 | 绑定刻度值 |
| `top` | `number \| string` | `0` | 距离内容区顶部的位置 |
| `alignX` | `'start' \| 'center' \| 'end'` | `'center'` | 水平对齐 |
| `alignY` | `'start' \| 'center' \| 'end'` | `'center'` | 垂直对齐 |

### ScaleGanttRangeLabel

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `start` | `number` | 必填 | 绑定区间起始值 |
| `end` | `number` | 必填 | 绑定区间结束值 |
| `anchor` | `'start' \| 'center' \| 'end'` | `'center'` | 横向锚点 |
| `placement` | `'top' \| 'bottom'` | `'top'` | 位于 bar 上方或下方 |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | 标签内容对齐方式 |
| `barTop` | `number \| string` | 必填 | 目标 bar 顶部位置 |
| `barHeight` | `number \| string` | 必填 | 目标 bar 高度 |
| `offset` | `number \| string` | `4` | 标签和 bar 间距 |

## Slot Props

默认 slot 会暴露以下工具：

| 字段/方法 | 说明 |
| --- | --- |
| `min` / `max` | 原始刻度范围 |
| `visibleMin` / `visibleMax` | 当前可视范围 |
| `zoom` | 当前缩放倍数 |
| `resetZoom()` | 重置缩放 |
| `valueToPercent(value)` | 刻度值转百分比位置 |
| `valueToStyle(value)` | 单点 `{ left }` 定位 |
| `valueToLayerTransformStyle(value)` | 单点 transform 定位 |
| `rangeToStyle(start, end)` | 区间 `{ left, width }` 定位 |
| `rangeToTransformStyle(start, end)` | 区间 transform 定位 |
| `rangeAnchorToValue(start, end, anchor)` | 返回区间锚点对应的刻度值 |
| `rangeAnchorToLayerTransformStyle(start, end, anchor)` | 返回区间锚点的单点 transform 定位 |
| `clampValue(value)` | 把值限制到当前可视范围 |
| `normalizeRange(start, end)` | 归一化区间并裁剪到当前可视范围 |

## 渲染模式

`ScaleGanttBar` 和 `ScaleGanttRange` 都支持两种模式：

```vue
<ScaleGanttBar :start="10" :end="30" render-mode="layout" />
<ScaleGanttBar :start="10" :end="30" render-mode="transform" />
```

- `layout`: 通过 `left + width` 定位，直观，适合低频更新
- `transform`: 通过 `translate3d + scaleX` 定位，适合高频实时更新

## Vue2 与 Vue3 的实现差异

对外 API 已同步，但内部实现仍有一处差异：

- Vue 3 的 `ScaleGanttLayer` 会通过 `Teleport` 自动挂到内部 `layer host`
- Vue 2 没有原生 `Teleport`，因此 `ScaleGanttLayer` 是普通绝对定位层

这不会影响两套版本的使用方式；如果你只依赖对外 API，可以按同一套业务写法维护。

## 维护约定

- 坐标、刻度、区间定位逻辑优先改 `vue3/core/useScaleGanttModel.ts`
- 缩放、拖拽、交互逻辑优先改 `vue3/core/useScaleGanttZoom.ts`
- Vue 2 对应逻辑同步到 `vue2/core/scaleGanttOptions.js`
- `.vue` 文件只保留结构和少量胶水代码，不把大段计算逻辑塞回组件
- 结构样式放组件自身或 `vue2/styles.css`，业务颜色/阴影/圆角交给使用方 slot
