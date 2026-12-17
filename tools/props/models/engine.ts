import { animated, box, corners, cyl } from '../kit.ts'

export const engine = () => [
  box(0, 0, 0, 0.9, 0.9, 0.12, 'iron'),
  ...[-0.27, 0, 0.27].flatMap((x) => [
    cyl(x, 0.05, 0.12, 0.11, 0.55, 'steel', 10),
    cyl(x, 0.05, 0.67, 0.13, 0.05, 'brass', 10),
    ...animated('piston', [x, 0.05, 0.9], [cyl(x, 0.05, 0.72, 0.03, 0.25, 'steel', 6)]),
  ]),
  box(0, 0.05, 0.12, 0.8, 0.3, 0.08, 'iron'),
  box(0, -0.3, 0.2, 0.7, 0.14, 0.14, 'copper'),
  ...animated('flywheel', [0.38, -0.3, 0.27], [cyl(0.38, -0.3, 0.27, 0.22, 0.06, 'iron', 12)]),
  ...corners(0.8, 0.8).map(([x, y]) => cyl(x, y, 0.12, 0.04, 0.08, 'brass', 6)),
  box(0, 0.4, 0.5, 0.5, 0.04, 0.3, 'iron'),
  box(0, 0.375, 0.62, 0.12, 0.012, 0.12, 'white'),
]
