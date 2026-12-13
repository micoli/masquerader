import { box, cyl, table } from '../kit.ts'

export const codex = () => [
  ...table(0.6, 0.5, 0.42),
  box(0, 0, 0.485, 0.5, 0.2, 0.1, 'iron'),
  ...[-0.18, -0.06, 0.06, 0.18].flatMap((x) => [
    cyl(x, -0.11, 0.54, 0.05, 0.03, 'brass', 10),
    box(x, -0.125, 0.6, 0.04, 0.01, 0.04, 'gold'),
  ]),
]
