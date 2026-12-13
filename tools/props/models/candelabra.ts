import { box, candle, cyl, wax } from '../kit.ts'
import type { Part } from '../mesh.ts'

const arms = (top: (x: number, z: number) => Part[]) => [
  cyl(0, 0, 0, 0.17, 0.05, 'brass'),
  cyl(0, 0, 0.04, 0.03, 0.85, 'brass', 6),
  box(0, 0, 0.8, 0.44, 0.035, 0.035, 'brass'),
  ...[
    [-0.2, 0.83],
    [0, 0.89],
    [0.2, 0.83],
  ].flatMap(([x, z]) => [cyl(x!, 0, z!, 0.05, 0.03, 'brass', 8), ...top(x!, z! + 0.028)]),
]

export const candelabra = () => arms((x, z) => candle(x, 0, z))

// Unlit: its flames appear while a crewmate lights it.
export const candelabraStand = () => arms((x, z) => [wax(x, 0, z)])
