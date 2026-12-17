import { box, cyl } from '../kit.ts'

export const lifeboat = () => [
  box(0, 0, 0.1, 0.5, 0.95, 0.22, 'white', [1.3, 0.8]),
  box(0, 0, 0.1, 0.5, 0.95, 0.04, 'red'),
  box(0, 0, 0.3, 0.56, 1.0, 0.04, 'flame'),
  ...[-0.25, 0, 0.25].map((y) => box(0, y, 0.2, 0.46, 0.06, 0.04, 'wood')),
  box(0, 0, 0, 0.24, 0.8, 0.1, 'iron'),
  cyl(0, -0.3, 0.3, 0.02, 0.4, 'wood_dark', 6),
]
