import { move, rotate } from '../mesh.ts'
import { box, cyl, lathe, table } from '../kit.ts'

export const gramophone = () => {
  const horn = lathe([[0, 0], [0.035, 0], [0.06, 0.18], [0.12, 0.3], [0.24, 0.38], [0.2, 0.38], [0, 0.24]], 10, 'brass')
  return [
    ...table(0.6, 0.55, 0.42),
    box(0, 0, 0.485, 0.4, 0.4, 0.14, 'wood_dark'),
    cyl(0, 0, 0.62, 0.17, 0.02, 'black', 12),
    cyl(0, 0, 0.636, 0.05, 0.012, 'red', 8),
    move(rotate(horn, 35, 'X'), 0.12, 0.1, 0.66),
  ]
}
