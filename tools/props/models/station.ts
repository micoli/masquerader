import { box, cyl } from '../kit.ts'
import { move, rotate } from '../mesh.ts'

const pedestal = (width: number, depth: number, height: number) => [
  box(0, 0, 0, width, depth, height, 'iron'),
  box(0, 0, height, width + 0.04, depth + 0.04, 0.03, 'steel'),
]

export const airlockPanel = () => [
  box(0, 0.1, 0, 0.8, 0.14, 1.05, 'steel'),
  box(0, -0.0, 0.1, 0.5, 0.02, 0.7, 'iron'),
  box(0, -0.012, 0.55, 0.3, 0.012, 0.22, 'glass'),
  box(0.3, -0.02, 0.5, 0.1, 0.02, 0.18, 'black'),
  ...[0, 1, 2].map((i) => box(0.3, -0.032, 0.54 + i * 0.05, 0.05, 0.01, 0.03, i === 0 ? 'flame' : 'leaf')),
]

export const dataTerminal = () => [
  ...pedestal(0.5, 0.4, 0.45),
  box(0, 0.05, 0.5, 0.42, 0.05, 0.3, 'black'),
  box(0, 0.02, 0.54, 0.36, 0.012, 0.22, 'sky'),
  box(0, -0.12, 0.49, 0.36, 0.14, 0.02, 'steel'),
]

export const hologram = () => [
  cyl(0, 0, 0, 0.26, 0.12, 'iron', 12),
  cyl(0, 0, 0.12, 0.2, 0.03, 'steel', 12),
  ...[0, 45].map((angle) => move(rotate(box(0, 0, 0, 0.26, 0.26, 0.4, 'sky', [0.01, 0.01]), angle, 'Z'), 0, 0, 0.35)),
  cyl(0, 0, 0.15, 0.02, 0.2, 'sky', 6),
]

export const synth = () => [
  ...pedestal(0.9, 0.46, 0.5),
  box(0, -0.06, 0.55, 0.8, 0.3, 0.03, 'black'),
  ...Array.from({ length: 8 }, (_, i) => box(-0.35 + i * 0.1, -0.12, 0.58, 0.08, 0.16, 0.02, i % 2 ? 'sky' : 'white')),
  box(0, 0.16, 0.55, 0.8, 0.04, 0.3, 'iron'),
  ...[-0.3, 0, 0.3].map((x) => cyl(x, 0.14, 0.7, 0.03, 0.03, 'flame', 8)),
]

export const coolantTank = () => [
  cyl(0, 0, 0, 0.3, 0.1, 'iron', 12),
  cyl(0, 0, 0.1, 0.24, 0.9, 'glass', 12),
  cyl(0, 0, 0.1, 0.2, 0.55, 'sky', 12),
  cyl(0, 0, 1.0, 0.27, 0.08, 'steel', 12),
  ...[-0.2, 0.2].map((x) => box(x, 0.28, 0.1, 0.05, 0.05, 0.9, 'steel')),
]

export const helmetRack = () => [
  box(0, 0.2, 0, 0.9, 0.1, 1.0, 'iron'),
  box(0, 0.05, 0.4, 0.9, 0.25, 0.04, 'steel'),
  ...[-0.28, 0, 0.28].flatMap((x) => [cyl(x, 0.02, 0.44, 0.11, 0.18, 'white', 10), box(x, -0.08, 0.5, 0.12, 0.02, 0.07, 'glass')]),
  ...[-0.28, 0, 0.28].map((x) => cyl(x, 0.02, 0.8, 0.1, 0.18, 'white', 10)),
]

export const beacon = () => [
  cyl(0, 0, 0, 0.1, 0.9, 'iron', 8, 0.05),
  cyl(0, 0, 0.9, 0.14, 0.18, 'flame', 10),
  cyl(0, 0, 1.08, 0.04, 0.1, 'steel', 6),
  cyl(0, 0, 0, 0.22, 0.06, 'steel', 10),
]

export const dataShelf = () => [
  box(0, 0.15, 0, 0.95, 0.3, 1.3, 'iron'),
  ...[0.12, 0.45, 0.78, 1.1].flatMap((z) =>
    Array.from({ length: 6 }, (_, i) =>
      box(-0.38 + i * 0.15, -0.02, z, 0.1, 0.02, 0.14, i % 3 === 0 ? 'sky' : i % 3 === 1 ? 'leaf' : 'flame'),
    ),
  ),
]

export const commsConsole = () => [
  ...pedestal(0.7, 0.45, 0.5),
  box(0, 0.12, 0.55, 0.6, 0.06, 0.4, 'black'),
  box(0, 0.085, 0.6, 0.5, 0.012, 0.3, 'sky'),
  cyl(-0.2, -0.1, 0.55, 0.05, 0.03, 'steel', 8),
  cyl(0.2, -0.1, 0.55, 0.05, 0.03, 'steel', 8),
  cyl(0.28, 0.2, 0.9, 0.012, 0.4, 'steel', 6),
]

export const sampleTable = () => [
  ...pedestal(0.7, 0.5, 0.42),
  ...[-0.17, 0.17].map((x) => cyl(x, 0, 0.47, 0.13, 0.16, 'glass', 10)),
  ...[-0.17, 0.17].map((x) => cyl(x, 0, 0.47, 0.06, 0.07, 'leaf', 8)),
]

export const console_ = () => [
  ...pedestal(0.95, 0.5, 0.45),
  box(0, 0.12, 0.5, 0.9, 0.05, 0.4, 'black'),
  box(0, 0.09, 0.54, 0.8, 0.012, 0.3, 'sky'),
  ...[-0.3, -0.1, 0.1, 0.3].map((x) => box(x, -0.12, 0.49, 0.1, 0.1, 0.02, x < 0 ? 'flame' : 'leaf')),
]

export const cryoPod = () => [
  box(0, 0, 0, 0.7, 1.2, 0.18, 'iron'),
  box(0, 0, 0.18, 0.6, 1.1, 0.1, 'steel'),
  box(0, 0, 0.28, 0.54, 1.04, 0.3, 'glass'),
  box(0, 0, 0.28, 0.54, 0.2, 0.34, 'white'),
  box(0, 0.5, 0.18, 0.5, 0.06, 0.3, 'black'),
  ...[-0.2, 0, 0.2].map((x) => box(x, 0.54, 0.34, 0.08, 0.02, 0.04, 'leaf')),
]

export const reactor = () => [
  cyl(0, 0, 0, 0.48, 0.25, 'iron', 14),
  cyl(0, 0, 0.25, 0.3, 1.0, 'flame', 12),
  cyl(0, 0, 0.55, 0.36, 0.06, 'steel', 12),
  cyl(0, 0, 0.85, 0.36, 0.06, 'steel', 12),
  cyl(0, 0, 1.25, 0.34, 0.08, 'iron', 12),
]
