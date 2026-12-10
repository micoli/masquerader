import { cyl, table, candle } from '../kit.ts'

export const diningTable = () => [
  ...table(1.9, 0.85, 0.5, 'wood', 'red'),
  ...[-0.6, 0, 0.6].flatMap((x) => [cyl(x, -0.24, 0.57, 0.11, 0.015, 'white'), cyl(x, 0.24, 0.57, 0.11, 0.015, 'white')]),
  cyl(0.3, 0, 0.58, 0.07, 0.04, 'gold'),
  ...candle(0.3, 0, 0.61),
  ...candle(-0.3, 0, 0.58),
]
