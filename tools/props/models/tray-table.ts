import { box, cyl, table } from '../kit.ts'

export const trayTable = () => [
  ...table(0.75, 0.55, 0.5, 'wood', 'white'),
  box(0, 0, 0.58, 0.56, 0.38, 0.025, 'steel'),
  cyl(-0.14, 0, 0.6, 0.12, 0.11, 'steel', 10, 0.02),
  cyl(-0.14, 0, 0.7, 0.025, 0.03, 'gold', 6),
  ...[
    [0.1, -0.07],
    [0.18, 0.08],
  ].map(([x, y]) => cyl(x!, y!, 0.6, 0.04, 0.11, 'glass', 6, 0.05)),
]
