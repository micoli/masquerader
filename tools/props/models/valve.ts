import { box, cyl, lathe } from '../kit.ts'
import { move, rotate } from '../mesh.ts'

export const valve = () => {
  const wheel = lathe(
    [
      [0.2, 0],
      [0.27, 0],
      [0.27, 0.05],
      [0.2, 0.05],
      [0.2, 0],
    ],
    10,
    'red',
  )
  const spokes = [
    box(0, 0, 0.012, 0.44, 0.04, 0.025, 'red'),
    box(0, 0, 0.012, 0.04, 0.44, 0.025, 'red'),
    cyl(0, 0, 0, 0.06, 0.07, 'gold', 8),
  ]
  return [
    cyl(0, 0.12, 0, 0.11, 0.8, 'copper', 8),
    cyl(0, 0.12, 0.2, 0.14, 0.06, 'brass', 8),
    box(0, -0.04, 0.55, 0.08, 0.24, 0.08, 'iron'),
    ...[wheel, ...spokes].map((part) => move(rotate(part, 90, 'X'), 0, -0.16, 0.59)),
  ]
}
