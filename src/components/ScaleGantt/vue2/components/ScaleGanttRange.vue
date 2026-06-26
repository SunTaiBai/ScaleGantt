<!--
  ScaleGanttRange Vue2 通用区间层组件。

  负责把 start/end 映射成横向区间位置，并提供 fill、默认内容和四个起止标签插槽。
  外观由使用方通过 slot 或 class 自己控制，组件只提供必要定位结构。
-->

<template>
  <div class="scale-gantt-range" :class="`scale-gantt-range--${renderMode}`" :style="rangeStyle">
    <!-- 起止标签插槽只在使用方传入时渲染，避免空节点影响布局。 -->
    <div
      v-if="hasSlot('top-start-label')"
      class="scale-gantt-range__label scale-gantt-range__label--top scale-gantt-range__label--start"
    >
      <slot name="top-start-label" :value="start"></slot>
    </div>
    <div
      v-if="hasSlot('top-end-label')"
      class="scale-gantt-range__label scale-gantt-range__label--top scale-gantt-range__label--end"
    >
      <slot name="top-end-label" :value="end"></slot>
    </div>
    <div
      v-if="hasSlot('bottom-start-label')"
      class="scale-gantt-range__label scale-gantt-range__label--bottom scale-gantt-range__label--start"
    >
      <slot name="bottom-start-label" :value="start"></slot>
    </div>
    <div
      v-if="hasSlot('bottom-end-label')"
      class="scale-gantt-range__label scale-gantt-range__label--bottom scale-gantt-range__label--end"
    >
      <slot name="bottom-end-label" :value="end"></slot>
    </div>

    <!-- fill 插槽用于渲染区间背景，默认不提供业务颜色。 -->
    <div class="scale-gantt-range__fill">
      <slot name="fill"></slot>
    </div>
    <!-- 默认插槽用于渲染区间上的业务内容。 -->
    <div class="scale-gantt-range__content">
      <slot></slot>
    </div>
  </div>
</template>

<script>
import { scaleGanttRangeProps } from '../core/props'
import { toCssSize } from '../core/utils'

export default {
  name: 'ScaleGanttRange',

  inject: ['scaleGantt'],

  props: scaleGanttRangeProps,

  computed: {
    /**
     * 组合区间定位样式和垂直尺寸。
     *
     * layout 模式会返回 left/width，transform 模式会返回 transform 和 CSS 变量。
     */
    rangeStyle() {
      return Object.assign(
        {},
        this.renderMode === 'transform'
          ? this.scaleGantt.rangeToTransformStyle(this.start, this.end)
          : this.scaleGantt.rangeToStyle(this.start, this.end),
        {
          top: toCssSize(this.top),
          height: toCssSize(this.height),
          '--scale-gantt-range-label-offset': toCssSize(this.labelOffset)
        }
      )
    }
  },

  methods: {
    /**
     * Vue2 需要同时兼容普通 slot 和 scoped slot。
     *
     * @param {string} name - slot 名称。
     * @returns {boolean} 是否传入了对应 slot。
     */
    hasSlot(name) {
      // Vue2 scoped slot 只能通过 $scopedSlots 读取；当前项目的 Vue3 ESLint 规则需要在这里局部豁免。
      // eslint-disable-next-line vue/no-deprecated-dollar-scopedslots-api
      const scopedSlots = this.$scopedSlots

      return Boolean(scopedSlots[name] || this.$slots[name])
    }
  }
}
</script>
