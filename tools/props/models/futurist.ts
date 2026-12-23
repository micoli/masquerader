import { box, cyl } from '../kit.ts'

export const serverRack = () => [
  box(0, 0.05, 0, 0.7, 0.45, 1.25, 'iron'),
  box(0, -0.18, 0.08, 0.6, 0.02, 1.1, 'black'),
  ...[0.16, 0.38, 0.6, 0.82, 1.04].flatMap((z, row) => [
    box(0, -0.195, z, 0.52, 0.012, 0.14, 'steel'),
    ...[-0.18, -0.09, 0].map((x, i) => box(x, -0.205, z + 0.05, 0.04, 0.012, 0.04, (row + i) % 3 === 0 ? 'flame' : 'sky')),
  ]),
]

export const specimenTube = () => [
  cyl(0, 0, 0, 0.34, 0.2, 'iron', 12),
  cyl(0, 0, 0.2, 0.22, 0.06, 'glass', 12),
  // The palette has no see-through glass: thin struts keep the specimen visible.
  ...[-0.2, 0.2].flatMap((x) => [-0.14, 0.14].map((y) => box(x, y, 0.2, 0.03, 0.03, 0.85, 'glass'))),
  cyl(0, 0, 0.35, 0.09, 0.3, 'leaf', 8, 0.05),
  cyl(0, 0, 0.65, 0.11, 0.14, 'leaf', 8, 0.03),
  cyl(0, 0, 1.05, 0.3, 0.12, 'steel', 12),
  cyl(0, 0, 1.17, 0.05, 0.12, 'iron', 6),
]

export const holoTable = () => [
  cyl(0, 0, 0, 0.18, 0.4, 'iron', 8),
  cyl(0, 0, 0.4, 0.45, 0.08, 'steel', 12),
  cyl(0, 0, 0.48, 0.36, 0.012, 'black', 12),
  cyl(0, 0, 0.62, 0.12, 0.2, 'sky', 10),
  cyl(0, 0, 0.71, 0.24, 0.015, 'glass', 12),
  cyl(0.24, 0, 0.78, 0.035, 0.06, 'flame', 6),
]

export const droneDock = () => [
  box(0, 0, 0, 0.8, 0.8, 0.06, 'iron'),
  cyl(0, 0, 0.06, 0.28, 0.03, 'steel', 12),
  cyl(0, 0, 0.16, 0.17, 0.14, 'white', 10, 0.12),
  cyl(0, -0.15, 0.2, 0.04, 0.05, 'flame', 8),
  ...[-0.24, 0.24].flatMap((x) => [box(x, 0, 0.22, 0.18, 0.05, 0.03, 'steel'), cyl(x * 1.35, 0, 0.25, 0.1, 0.02, 'black', 8)]),
  box(0, 0.34, 0.06, 0.1, 0.08, 0.5, 'steel'),
  box(0, 0.33, 0.56, 0.12, 0.1, 0.06, 'sky'),
]

export const plasmaConduit = () => [
  box(0, 0, 0, 0.6, 0.6, 0.14, 'iron'),
  cyl(0, 0, 0.14, 0.11, 1.0, 'sky', 8),
  ...[0.3, 0.6, 0.9].map((z) => cyl(0, 0, z, 0.19, 0.07, 'steel', 10)),
  box(0, 0, 1.14, 0.5, 0.5, 0.12, 'iron'),
  ...[-0.22, 0.22].map((x) => cyl(x, 0, 0.14, 0.035, 1.0, 'copper', 6)),
]

const sprout = (x: number, z: number, size: number) => [
  cyl(x, 0, z, 0.015, size, 'leaf', 5),
  cyl(x, 0, z + size * 0.5, size * 0.45, size * 0.6, 'leaf', 7, 0.01),
]

export const hydroponics = () => [
  ...[-0.86, 0.86].flatMap((x) => [-0.24, 0.24].map((y) => box(x, y, 0, 0.06, 0.06, 1.3, 'steel'))),
  ...[0.14, 0.68].flatMap((z, tier) => [
    box(0, 0, z, 1.76, 0.5, 0.1, 'white'),
    box(0, 0, z + 0.1, 1.66, 0.4, 0.012, 'sky'),
    ...[-0.66, -0.33, 0, 0.33, 0.66].flatMap((x, i) => sprout(x, z + 0.1, (i + tier) % 2 ? 0.2 : 0.27)),
    box(0, 0, z + 0.48, 1.66, 0.14, 0.04, 'flame'),
  ]),
  box(0, 0, 1.3, 1.8, 0.56, 0.06, 'iron'),
  cyl(0.8, 0.27, 0.14, 0.035, 1.16, 'copper', 6),
]
