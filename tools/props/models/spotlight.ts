import { animated, box, cyl } from '../kit.ts'

export const spotlight = () => [
  cyl(0, 0, 0, 0.18, 0.05, 'iron', 8),
  box(0, 0, 0.05, 0.06, 0.06, 0.7, 'iron'),
  ...animated('lamp', [0, 0, 0.78], [box(0, 0, 0.7, 0.2, 0.3, 0.2, 'black', [1.3, 1.3]), box(0, -0.16, 0.72, 0.16, 0.02, 0.16, 'flame')]),
  box(0, 0.02, 0.76, 0.3, 0.04, 0.04, 'iron'),
]
