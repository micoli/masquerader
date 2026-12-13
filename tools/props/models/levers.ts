import { box, cyl, table } from '../kit.ts'

export const levers = () => [
  ...table(0.6, 0.5, 0.42),
  box(0, 0, 0.45, 0.5, 0.2, 0.04, 'iron'),
  ...[-0.15, -0.075, 0, 0.075, 0.15].flatMap((x, index) => [
    box(x, 0, 0.5, 0.012, 0.012, 0.1, 'steel'),
    cyl(x, 0, 0.55 + (index % 2) * 0.05, 0.025, 0.03, index % 2 ? 'red' : 'gold', 8),
  ]),
]
