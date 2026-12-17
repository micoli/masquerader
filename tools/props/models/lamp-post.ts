import { box, cyl } from '../kit.ts'

export const lampPost = () => [
  cyl(0, 0, 0, 0.14, 0.12, 'iron', 8, 0.08),
  cyl(0, 0, 0.12, 0.04, 1.3, 'iron', 6),
  box(0, 0, 1.42, 0.22, 0.22, 0.28, 'glass', [0.8, 0.8]),
  cyl(0, 0, 1.42, 0.03, 0.28, 'flame', 6),
  box(0, 0, 1.7, 0.3, 0.3, 0.06, 'black', [0.3, 0.3]),
]
