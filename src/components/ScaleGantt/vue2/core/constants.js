/**
 * ScaleGantt Vue2 默认常量。
 *
 * 这里只放无状态配置，方便 Vue2 和 Vue3 在默认行为上保持一致。
 */

/** 默认多级刻度配置，从大刻度到小刻度依次渲染。 */
export const DEFAULT_SCALE_GANTT_TICKS = [
  { step: 10, height: 18, label: true },
  { step: 5, height: 12 },
  { step: 1, height: 6 }
]

/** 区间渲染模式，layout 优先显示稳定性，transform 优先高频更新性能。 */
export const SCALE_GANTT_RENDER_MODES = ['layout', 'transform']
