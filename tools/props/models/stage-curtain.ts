import { box } from '../kit.ts'

export const stageCurtain = () => [
  box(0, 0, 0.8, 1.2, 0.1, 0.06, 'brass'),
  ...[-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].map((x, i) => box(x, i % 2 ? -0.03 : 0, 0, 0.2, 0.1, 0.84, 'red', [1.1, 1])),
  box(0, -0.04, 0.72, 1.2, 0.04, 0.1, 'gold'),
]
