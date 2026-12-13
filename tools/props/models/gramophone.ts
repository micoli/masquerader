import { animated, box, cyl, lathe, table } from '../kit.ts'
import { move, rotate } from '../mesh.ts'

export const gramophone = () => {
  const horn = lathe(
    [
      [0, 0],
      [0.035, 0],
      [0.06, 0.18],
      [0.12, 0.3],
      [0.24, 0.38],
      [0.2, 0.38],
      [0, 0.24],
    ],
    10,
    'brass',
  )
  return [
    ...table(0.6, 0.55, 0.42),
    box(0, 0, 0.485, 0.4, 0.4, 0.14, 'wood_dark'),
    ...animated(
      'disc',
      [0, 0, 0.62],
      [cyl(0, 0, 0.62, 0.17, 0.02, 'black', 12), cyl(0, 0, 0.636, 0.05, 0.012, 'red', 8), box(0.11, 0, 0.64, 0.09, 0.012, 0.003, 'steel')],
    ),
    move(rotate(horn, 35, 'X'), 0.12, 0.1, 0.66),
  ]
}
