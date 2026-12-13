import { box, cyl } from '../kit.ts'

export const maskStand = () => [
  cyl(0, 0, 0, 0.18, 0.04, 'wood_dark', 8),
  cyl(0, 0, 0.04, 0.03, 0.62, 'brass', 6),
  box(0, 0, 0.62, 0.62, 0.04, 0.04, 'brass'),
  ...(
    [
      [-0.22, 'red'],
      [0, 'blue'],
      [0.22, 'green'],
    ] as const
  ).flatMap(([x, color]) => [
    box(x, -0.03, 0.66, 0.18, 0.03, 0.08, color),
    box(x - 0.045, -0.05, 0.69, 0.04, 0.01, 0.025, 'black'),
    box(x + 0.045, -0.05, 0.69, 0.04, 0.01, 0.025, 'black'),
    box(x, -0.03, 0.74, 0.02, 0.02, 0.05, 'gold'),
  ]),
]
