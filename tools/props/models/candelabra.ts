import { box, cyl, candle } from '../kit.ts'

export const candelabra = () => [
  cyl(0, 0, 0, 0.17, 0.05, 'brass'),
  cyl(0, 0, 0.04, 0.03, 0.85, 'brass', 6),
  box(0, 0, 0.8, 0.44, 0.035, 0.035, 'brass'),
  ...[[-0.2, 0.83], [0, 0.89], [0.2, 0.83]].flatMap(([x, z]) => [cyl(x!, 0, z!, 0.05, 0.03, 'brass', 8), ...candle(x!, 0, z! + 0.028)]),
]
