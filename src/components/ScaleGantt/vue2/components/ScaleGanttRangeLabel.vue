<!--
  ScaleGanttRangeLabel Vue2 独立区间标签组件。

  用 start/end 和 anchor 计算标签横向位置，用 barTop/barHeight/placement 计算垂直位置。
  适合需要把标签写在 Range 外部、但仍跟随区间位置移动的场景。
-->

<template>
  <div class="scale-gantt-range-label" :style="labelStyle">
    <div class="scale-gantt-range-label__content">
      <slot></slot>
    </div>
  </div>
</template>

<script>
import { scaleGanttRangeLabelProps } from '../core/props'
import { toCssSize } from '../core/utils'

export default {
  name: 'ScaleGanttRangeLabel',

  inject: ['scaleGantt'],

  props: scaleGanttRangeLabelProps,

  computed: {
    /**
     * 标签根节点的定位样式。
     *
     * 横向位置来自区间锚点，纵向位置由目标 bar 的 top/height 和 placement 决定。
     */
    labelStyle() {
      return Object.assign(
        {},
        this.scaleGantt.rangeAnchorToLayerTransformStyle(this.start, this.end, this.anchor),
        {
          top: this.getLabelTop(),
          '--scale-gantt-label-x': this.getAlignTranslate(this.align),
          '--scale-gantt-label-y': this.placement === 'top' ? '-100%' : '0'
        }
      )
    }
  },

  methods: {
    /**
     * 计算标签顶部位置。
     *
     * @returns {string} 可绑定到 top 的 CSS 表达式。
     */
    getLabelTop() {
      const barTop = toCssSize(this.barTop)
      const barHeight = toCssSize(this.barHeight)
      const offset = toCssSize(this.offset)

      return this.placement === 'top'
        ? `calc(${barTop} - ${offset})`
        : `calc(${barTop} + ${barHeight} + ${offset})`
    },

    /**
     * 根据对齐方式计算内容层的水平 translate。
     *
     * @param {'start'|'center'|'end'} align - 标签相对锚点的对齐方式。
     * @returns {string} CSS translateX 值。
     */
    getAlignTranslate(align) {
      if (align === 'start') {
        return '0'
      }

      if (align === 'end') {
        return '-100%'
      }

      return '-50%'
    }
  }
}
</script>
