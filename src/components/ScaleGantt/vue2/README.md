# ScaleGantt Vue 2

这是 `ScaleGantt` 的 Vue 2 + JavaScript 版本。

它和 Vue 3 版本保持同一套对外语义：

- 相同的基础组件名
- 相同的刻度、缩放、平移能力
- 相同的 `layout` / `transform` 渲染模式
- 相同的 slot props
- 相同的 `ScaleGanttRangeLabel` 锚点标签能力

## 导入

```js
import {
  ScaleGantt,
  ScaleGanttBar,
  ScaleGanttLayer,
  ScaleGanttPoint,
  ScaleGanttRange,
  ScaleGanttRangeLabel
} from '@/components/ScaleGantt/vue2'

import '@/components/ScaleGantt/vue2/styles.css'
```

## 基础用法

```html
<ScaleGantt
  :min="0"
  :max="100"
  :reverse="reverse"
  :ticks="ticks"
  :wheel-zoom="wheelZoom"
  :max-zoom="12"
>
  <template
    slot-scope="{
      valueToLayerTransformStyle,
      visibleMin,
      visibleMax,
      zoom,
      resetZoom
    }"
  >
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
      <template slot="fill">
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
```

## 组件清单

- `ScaleGantt`
- `ScaleGanttBar`
- `ScaleGanttRange`
- `ScaleGanttPoint`
- `ScaleGanttLayer`
- `ScaleGanttRangeLabel`

## 可用 slot props

Vue 2 默认 slot 会暴露这些字段和方法：

- `min`
- `max`
- `reverse`
- `visibleMin`
- `visibleMax`
- `zoom`
- `valueToPercent(value)`
- `valueToStyle(value)`
- `valueToLayerTransformStyle(value)`
- `rangeToStyle(start, end)`
- `rangeToTransformStyle(start, end)`
- `rangeAnchorToValue(start, end, anchor)`
- `rangeAnchorToLayerTransformStyle(start, end, anchor)`
- `clampValue(value)`
- `normalizeRange(start, end)`
- `resetZoom()`

## 组件说明

### ScaleGantt

负责：

- 渲染底部刻度尺
- 提供坐标换算能力
- 处理滚轮缩放
- 处理放大后的拖拽平移
- 通过默认 slot 暴露上下文工具

### ScaleGanttBar

`ScaleGanttBar` 是 `ScaleGanttRange` 的轻量封装，只负责 bar 的位置和尺寸，不负责业务外观。

### ScaleGanttRange

`ScaleGanttRange` 支持：

- `fill` 插槽
- 默认内容插槽
- `top-start-label`
- `top-end-label`
- `bottom-start-label`
- `bottom-end-label`

### ScaleGanttPoint

用于单点定位内容，比如：

- 节点
- 圆点
- 标签
- 图标

### ScaleGanttLayer

用于单点 transform 定位层，通常配合 `valueToLayerTransformStyle()` 或
`rangeAnchorToLayerTransformStyle()` 一起使用。

### ScaleGanttRangeLabel

用于“写在 Range 组件外部，但仍跟随区间移动”的独立标签。

常见场景：

- 标签要脱离 bar 本体
- 标签要单独控制层级
- 标签要复用统一定位逻辑

## Vue 2 与 Vue 3 的差异

对外 API 已同步，内部实现仍有一处差异：

- Vue 3 的 `ScaleGanttLayer` 会通过 `Teleport` 自动挂到内部 layer host
- Vue 2 没有原生 `Teleport`，因此 `ScaleGanttLayer` 仍是普通绝对定位层

如果你的业务只使用公开 API，不需要为这个差异单独适配。

## 维护约定

- Vue 2 的核心逻辑集中在 `core/scaleGanttOptions.js`
- 新增或修改 props 时，同时更新 `core/props.js`
- 组件 `.vue` 文件只放结构和少量胶水代码
- 结构样式统一放在 `styles.css`
- 坐标和交互行为优先对照 `../README.md` 与 `../vue3/` 实现同步维护
