/**
 * 把数字尺寸统一转成 px 字符串，字符串尺寸保持原样。
 *
 * @param value - 数字或字符串尺寸。
 * @returns 可直接用于 CSS 的尺寸值。
 */
export function toCssSize(value: number | string) {
  return typeof value === 'number' ? `${value}px` : value
}
