import { cyl, table } from '../kit.ts'

export const clocheTable = () => [
  ...table(0.75, 0.6, 0.5, 'wood', 'white'),
  ...[-0.22, 0, 0.22].flatMap((x) => [
    cyl(x, 0, 0.57, 0.1, 0.015, 'steel', 10),
    cyl(x, 0, 0.585, 0.09, 0.1, 'steel', 10, 0.02),
    cyl(x, 0, 0.685, 0.02, 0.025, 'gold', 6),
  ]),
]
