/**
 * ScaleGantt Vue2 通用工具函数。
 *
 * 这里放组件之间共享的纯函数，避免把基础转换和校验逻辑散落在各个 `.vue` 文件里。
 */

/**
 * 把数字尺寸统一转换成 px 字符串，字符串尺寸保持原样。
 *
 * @param {number|string} value - 数字或 CSS 尺寸字符串。
 * @returns {string} 可直接绑定到 style 的 CSS 尺寸值。
 */
export function toCssSize(value) {
  return typeof value === 'number' ? `${value}px` : value
}

/**
 * 把数值限制在指定范围内。
 *
 * @param {number} value - 需要限制的数值。
 * @param {number} min - 允许的最小值。
 * @param {number} max - 允许的最大值。
 * @returns {number} 被限制在 min 和 max 之间的数值。
 */
export function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

/**
 * 校验区间渲染模式。
 *
 * @param {string} value - 传入的 renderMode。
 * @returns {boolean} 是否是组件支持的渲染模式。
 */
export function isScaleGanttRenderMode(value) {
  return value === 'layout' || value === 'transform'
}

/**
 * 校验单点内容相对刻度点的对齐方式。
 *
 * @param {string} value - 传入的对齐方式。
 * @returns {boolean} 是否是组件支持的对齐方式。
 */
export function isScaleGanttPointAlign(value) {
  return value === 'start' || value === 'center' || value === 'end'
}
