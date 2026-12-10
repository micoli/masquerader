import { box, type Color } from '../kit.ts'

export const rug = (w: number, d: number, color: Color) => [
  box(0, 0, 0, w, d, 0.012, 'gold'),
  box(0, 0, 0.006, w - 0.16, d - 0.16, 0.012, color),
  box(0, 0, 0.012, w * 0.35, d * 0.35, 0.012, 'cream'),
]
