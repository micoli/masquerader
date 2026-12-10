import { box } from '../kit.ts'

export const pew = () => [
  box(0, 0, 0.26, 1.5, 0.38, 0.07, 'wood'),
  box(0, 0.18, 0.32, 1.5, 0.06, 0.4, 'wood'),
  ...[-0.74, 0.74].map((x) => box(x, 0.02, 0, 0.08, 0.44, 0.5, 'wood_dark')),
]
