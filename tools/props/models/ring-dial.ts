import { box, cyl, table } from '../kit.ts'

export const ringDial = () => [
  ...table(0.6, 0.5, 0.42),
  box(0, 0, 0.485, 0.46, 0.4, 0.1, 'iron'),
  cyl(0, 0, 0.585, 0.17, 0.03, 'brass', 12),
  cyl(0, 0, 0.615, 0.12, 0.03, 'copper', 12),
  cyl(0, 0, 0.645, 0.07, 0.03, 'gold', 12),
  box(0, -0.2, 0.585, 0.03, 0.02, 0.09, 'red'),
]
