<!--
  ScaleGanttPoint Vue2 单点数据组件。
  使用方只需要传 value 和 top，组件负责把刻度值转换为横向位置；
  圆点、文字等实际外观由默认 slot 自定义。
-->

<template>
  <div class="scale-gantt-point" :style="pointStyle">
    <div class="scale-gantt-point__content">
      <slot :value="value"></slot>
    </div>
  </div>
</template>

<script>
import { scaleGanttPointProps } from '../core/props'
import { toCssSize } from '../core/utils'

export default {
  name: 'ScaleGanttPoint',

  inject: ['scaleGantt'],

  props: scaleGanttPointProps,

  computed: {
    /**
     * 单点根节点的定位样式。
     *
     * @returns {object} 可直接绑定到 style 的横向 transform、top 和对齐变量。
     */
    pointStyle() {
      return Object.assign({}, this.scaleGantt.valueToLayerTransformStyle(this.value), {
        top: toCssSize(this.top),
        '--scale-gantt-point-x': this.alignToTranslate(this.alignX),
        '--scale-gantt-point-y': this.alignToTranslate(this.alignY)
      })
    }
  },

  methods: {
    /**
     * 把点内容对齐方式转换为 CSS translate 值。
     *
     * @param {'start'|'center'|'end'} align - start 表示不偏移，center 表示居中，end 表示反向偏移完整尺寸。
     * @returns {string} 可直接写入 CSS 变量的 translate 值。
     */
    alignToTranslate(align) {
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
