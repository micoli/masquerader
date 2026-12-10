import { box } from '../kit.ts'

export const wireBox = () => [
  box(0, 0.1, 0, 0.12, 0.12, 0.45, 'iron'),
  box(0, 0.08, 0.4, 0.62, 0.2, 0.5, 'steel'),
  box(0, -0.025, 0.45, 0.5, 0.02, 0.4, 'black'),
  ...(['red', 'blue', 'flame', 'leaf'] as const).map((color, k) => box(0, -0.042, 0.5 + 0.09 * k, 0.4, 0.015, 0.035, color)),
]
