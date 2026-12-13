import { animated, box, cyl } from '../kit.ts'
import { move, rotate } from '../mesh.ts'

export const clock = () => [
  box(0, 0, 0, 0.42, 0.28, 0.12, 'wood_dark'),
  box(0, 0, 0.11, 0.32, 0.22, 0.72, 'wood'),
  box(0, -0.115, 0.2, 0.18, 0.012, 0.5, 'glass'),
  ...animated(
    'pendulum',
    [0, -0.125, 0.56],
    [box(0, -0.125, 0.27, 0.03, 0.012, 0.29, 'brass'), move(rotate(cyl(0, 0, 0, 0.06, 0.02, 'gold', 8), 90, 'X'), 0, -0.12, 0.26)],
  ),
  box(0, 0, 0.82, 0.46, 0.3, 0.38, 'wood_dark'),
  box(0, -0.152, 0.87, 0.3, 0.012, 0.28, 'white'),
  ...animated('hand', [0, -0.162, 1.011], [box(0, -0.162, 1.0, 0.025, 0.01, 0.12, 'black')]),
  box(0.04, -0.162, 1.0, 0.09, 0.01, 0.022, 'black'),
  box(0, 0, 1.19, 0.5, 0.32, 0.07, 'wood'),
]
