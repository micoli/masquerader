import { box } from '../kit.ts'

export const bench = () => [
  box(0, 0, 0.3, 0.95, 0.4, 0.06, 'wood'),
  box(0, 0.18, 0.4, 0.95, 0.05, 0.3, 'wood'),
  ...[-0.4, 0.4].map((x) => box(x, 0, 0, 0.07, 0.38, 0.3, 'iron')),
  ...[-0.4, 0.4].map((x) => box(x, 0.18, 0.3, 0.07, 0.05, 0.4, 'iron')),
]
