import { inject } from 'vue'
import { scaleGanttKey } from '../types'

/**
 * 获取最近一层 ScaleGantt 提供的坐标换算能力。
 * 适合在自定义 bar、marker、选区等子组件里使用。
 *
 * @returns ScaleGantt 提供的坐标换算上下文。
 * @throws 当当前组件不在 ScaleGantt 内部使用时抛出错误。
 */
export function useScaleGantt() {
  const context = inject(scaleGanttKey)

  if (!context) {
    throw new Error('useScaleGantt must be used inside <ScaleGantt>.')
  }

  return context
}
