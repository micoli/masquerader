import { box as boxPart, lathe as lathePart, move, prism, rotate, type Part } from './mesh.ts'
import { Palette } from './palette.ts'

// Units are map cells, Z up, front on -Y; each model is centred on its cell and stands on z = 0.
export const palette = new Palette([
  ['wood', '#a56d40', 0, 0.8], ['wood_dark', '#6e442a', 0, 0.8], ['wood_light', '#b98656', 0, 0.8],
  ['red', '#9c2630', 0, 0.9], ['red_dark', '#6e1620', 0, 0.9], ['green', '#2f6b4a', 0, 0.9], ['blue', '#2f4f8f', 0, 0.9],
  ['cream', '#eadfc6', 0, 0.9], ['white', '#f4f4f0', 0, 0.5], ['black', '#1d1b22', 0, 0.4],
  ['gold', '#e8b93f', 0.15, 0.4], ['brass', '#c99b45', 0.15, 0.35], ['copper', '#c9784a', 0.15, 0.4],
  ['steel', '#b4bbc5', 0.15, 0.35], ['iron', '#62646e', 0.1, 0.5], ['stone', '#b9b2a4', 0, 0.9], ['stone_dark', '#8c8678', 0, 0.9],
  ['leaf', '#4f9a46', 0, 0.8], ['pot', '#c26238', 0, 0.8], ['flame', '#ffc24a', 0, 0.5, 1.5], ['glass', '#bfe6f2', 0, 0.2],
  ['sky', '#8fc4e8', 0, 0.9], ['skin', '#e8bd95', 0, 0.8], ['night', '#252a4a', 0, 0.9],
])

type Color = Parameters<typeof palette.index>[0]
type Profile = readonly (readonly [number, number])[]

const box = (x: number, y: number, z: number, sx: number, sy: number, sz: number, color: Color, taper?: readonly [number, number]) =>
  boxPart([sx, sy, sz], [x, y, z], palette.index(color), taper)

const cyl = (x: number, y: number, z: number, r: number, h: number, color: Color, sides = 10, top?: number) =>
  prism(sides, r, h, [x, y, z], palette.index(color), top)

const lathe = (profile: Profile, segments: number, color: Color, z = 0) => lathePart(profile, segments, [0, 0, z], palette.index(color))

const corners = (w: number, d: number) => [-1, 1].flatMap((sx) => [-1, 1].map((sy) => [(sx * w) / 2, (sy * d) / 2] as const))

const table = (w: number, d: number, h = 0.5, top: Color = 'wood', cloth?: Color): Part[] => [
  box(0, 0, h, w, d, 0.07, top),
  ...corners(w - 0.16, d - 0.16).map(([x, y]) => box(x, y, 0, 0.08, 0.08, h + 0.01, 'wood_dark')),
  ...(cloth ? [box(0, 0, h + 0.065, w * 0.55, d + 0.03, 0.015, cloth)] : []),
]

const candle = (x: number, y: number, z: number) => [cyl(x, y, z, 0.025, 0.1, 'cream', 6), cyl(x, y, z + 0.098, 0.022, 0.06, 'flame', 5, 0.002)]

const diningTable = () => [
  ...table(1.9, 0.85, 0.5, 'wood', 'red'),
  ...[-0.6, 0, 0.6].flatMap((x) => [cyl(x, -0.24, 0.57, 0.11, 0.015, 'white'), cyl(x, 0.24, 0.57, 0.11, 0.015, 'white')]),
  cyl(0.3, 0, 0.58, 0.07, 0.04, 'gold'),
  ...candle(0.3, 0, 0.61),
  ...candle(-0.3, 0, 0.58),
]

const chair = () => [
  box(0, 0, 0.28, 0.42, 0.42, 0.06, 'wood'),
  box(0, 0, 0.335, 0.36, 0.36, 0.03, 'red'),
  ...corners(0.34, 0.34).map(([x, y]) => box(x, y, 0, 0.055, 0.055, 0.29, 'wood_dark')),
  ...[-0.17, 0.17].map((x) => box(x, 0.18, 0.33, 0.055, 0.055, 0.46, 'wood_dark')),
  box(0, 0.18, 0.56, 0.38, 0.045, 0.2, 'wood'),
]

const armchair = (width = 0.7, color: Color = 'green') => [
  box(0, 0, 0.06, width, 0.62, 0.22, color),
  box(0, 0.25, 0.27, width, 0.14, 0.45, color),
  box(0, -0.06, 0.275, width - 0.2, 0.46, 0.08, 'cream'),
  ...[-1, 1].map((x) => box(x * (width / 2 - 0.06), -0.03, 0.27, 0.14, 0.54, 0.2, color)),
  ...corners(width - 0.1, 0.5).map(([x, y]) => box(x, y, 0, 0.07, 0.07, 0.07, 'wood_dark')),
]

const BOOK_COLORS: Color[] = ['red', 'blue', 'green', 'cream', 'gold']

const books = (level: number, z: number) => {
  const parts: Part[] = []
  let x = -0.4
  for (let k = 0; k < 10; k++) {
    const width = 0.055 + 0.02 * ((k + level) % 3)
    if (x + width > 0.4) break
    parts.push(box(x + width / 2, 0.02, z, width, 0.22, 0.22 + 0.025 * ((k * 5 + level) % 3), BOOK_COLORS[(k + 2 * level) % 5]!))
    x += width + 0.012
  }
  return parts
}

const bookshelf = () => [
  box(0, 0.16, 0, 0.96, 0.05, 1.15, 'wood_dark'),
  ...[-0.47, 0.47].map((x) => box(x, 0.02, 0, 0.06, 0.32, 1.15, 'wood')),
  ...[0.04, 0.4, 0.76].flatMap((z, level) => [box(0, 0.02, z - 0.04, 0.9, 0.3, 0.045, 'wood'), ...books(level, z)]),
  box(0, 0.02, 1.12, 1.0, 0.36, 0.06, 'wood'),
]

const desk = () => [
  box(0, 0, 0.5, 0.95, 0.6, 0.07, 'wood'),
  box(-0.32, 0, 0, 0.26, 0.52, 0.5, 'wood_dark'),
  box(0.4, 0, 0, 0.07, 0.52, 0.5, 'wood_dark'),
  ...[0.18, 0.38].map((z) => box(-0.32, -0.265, z, 0.18, 0.015, 0.025, 'gold')),
  box(0.08, -0.05, 0.568, 0.34, 0.24, 0.012, 'cream'),
  cyl(0.34, 0.14, 0.568, 0.05, 0.06, 'black', 8),
  ...candle(-0.34, 0.12, 0.568),
]

const painting = (sky: Color, ground: Color, motif: 'portrait' | 'landscape') => {
  const frame = [box(0, 0, 0, 0.74, 0.05, 0.52, 'gold'), box(0, -0.028, 0.06, 0.62, 0.012, 0.4, sky), box(0, -0.036, 0.06, 0.62, 0.012, 0.15, ground)]
  if (motif === 'portrait')
    return [
      ...frame,
      box(0, -0.044, 0.08, 0.26, 0.012, 0.16, 'red'),
      box(0, -0.052, 0.23, 0.17, 0.012, 0.18, 'skin'),
      box(0, -0.06, 0.31, 0.2, 0.012, 0.035, 'black'),
    ]
  return [
    ...frame,
    cyl(0.16, -0.04, 0.34, 0.01, 0.01, 'gold'),
    box(0.17, -0.044, 0.31, 0.1, 0.012, 0.1, 'flame'),
    box(-0.12, -0.046, 0.19, 0.22, 0.012, 0.13, 'leaf', [0.25, 1]),
  ]
}

const plant = () => [
  cyl(0, 0, 0, 0.14, 0.26, 'pot', 8, 0.2),
  cyl(0, 0, 0.25, 0.17, 0.02, 'wood_dark', 8),
  ...Array.from({ length: 7 }, (_, k) => {
    const angle = (k * 2 * Math.PI) / 7
    return cyl(Math.cos(angle) * 0.13, Math.sin(angle) * 0.13, 0.28 + 0.07 * (k % 3), 0.12, 0.34, 'leaf', 5, 0.01)
  }),
  cyl(0, 0, 0.4, 0.13, 0.48, 'leaf', 6, 0.01),
]

const candelabra = () => [
  cyl(0, 0, 0, 0.17, 0.05, 'brass'),
  cyl(0, 0, 0.04, 0.03, 0.85, 'brass', 6),
  box(0, 0, 0.8, 0.44, 0.035, 0.035, 'brass'),
  ...[[-0.2, 0.83], [0, 0.89], [0.2, 0.83]].flatMap(([x, z]) => [cyl(x!, 0, z!, 0.05, 0.03, 'brass', 8), ...candle(x!, 0, z! + 0.028)]),
]

const rug = (w: number, d: number, color: Color) => [
  box(0, 0, 0, w, d, 0.012, 'gold'),
  box(0, 0, 0.006, w - 0.16, d - 0.16, 0.012, color),
  box(0, 0, 0.012, w * 0.35, d * 0.35, 0.012, 'cream'),
]

const fireplace = () => [
  ...[-0.6, 0.6].map((x) => box(x, 0.05, 0, 0.26, 0.4, 0.62, 'stone')),
  box(0, 0.2, 0, 0.98, 0.1, 0.62, 'black'),
  box(0, 0.02, 0.6, 1.6, 0.5, 0.12, 'stone_dark'),
  box(0, 0.12, 0.71, 1.1, 0.3, 0.45, 'stone'),
  ...[-0.12, 0.18].map((x) => box(x, -0.02, 0, 0.55, 0.1, 0.09, 'wood_dark')),
  ...[[-0.18, 0.22], [0, 0.32], [0.17, 0.2]].map(([x, h]) => cyl(x!, -0.02, 0.08, 0.09, h!, 'flame', 5, 0.01)),
  ...candle(-0.6, -0.05, 0.715),
  ...candle(0.6, -0.05, 0.715),
]

const piano = () => [
  box(0, 0.18, 0.4, 1.3, 0.9, 0.22, 'black'),
  box(0, 0.62, 0.4, 0.8, 0.3, 0.215, 'black'),
  box(0, -0.34, 0.4, 1.3, 0.18, 0.1, 'black'),
  box(0, -0.35, 0.495, 1.16, 0.13, 0.025, 'white'),
  ...Array.from({ length: 9 }, (_, k) => box(-0.5 + k * 0.125, -0.31, 0.515, 0.05, 0.07, 0.02, 'black')),
  ...[[-0.56, -0.3], [0.56, -0.3], [0, 0.66]].map(([x, y]) => box(x!, y!, 0, 0.09, 0.09, 0.41, 'black')),
  box(0, -0.2, 0.6, 0.5, 0.03, 0.24, 'black'),
  box(0, -0.22, 0.66, 0.38, 0.015, 0.16, 'cream'),
  ...candle(0.5, 0.1, 0.62),
]

const counter = () => [
  box(0, 0.05, 0, 0.98, 0.62, 0.5, 'wood_light'),
  box(0, 0.03, 0.49, 1.0, 0.7, 0.07, 'stone'),
  ...[-0.23, 0.23].map((x) => box(x, -0.265, 0.06, 0.4, 0.015, 0.38, 'wood')),
  ...[-0.07, 0.07].map((x) => box(x, -0.28, 0.34, 0.03, 0.02, 0.08, 'brass')),
  cyl(-0.22, 0.05, 0.555, 0.15, 0.14, 'copper'),
  cyl(0.2, 0.12, 0.555, 0.09, 0.22, 'white', 8),
  box(0.26, -0.14, 0.555, 0.26, 0.2, 0.025, 'wood_dark'),
]

const stove = () => [
  box(0, 0.05, 0, 0.9, 0.65, 0.52, 'iron'),
  box(0, 0.05, 0.51, 0.96, 0.7, 0.05, 'black'),
  box(0, -0.285, 0.1, 0.5, 0.02, 0.26, 'black'),
  box(0, -0.3, 0.14, 0.38, 0.015, 0.14, 'flame'),
  box(0, -0.31, 0.37, 0.56, 0.03, 0.025, 'brass'),
  ...[-0.22, 0.22].map((x) => cyl(x, 0.05, 0.558, 0.14, 0.012, 'iron')),
  cyl(-0.22, 0.05, 0.565, 0.13, 0.18, 'copper'),
  cyl(0.3, 0.3, 0.55, 0.08, 0.65, 'iron', 8),
]

const barrel = () => [
  lathe([[0, 0], [0.24, 0], [0.3, 0.2], [0.3, 0.42], [0.24, 0.62], [0, 0.62]], 10, 'wood'),
  ...[0.1, 0.49].map((z) => cyl(0, 0, z, 0.295, 0.035, 'iron')),
]

const boiler = () => [
  cyl(0, 0, 0.12, 0.55, 0.8, 'copper', 12),
  cyl(0, 0, 0.91, 0.55, 0.18, 'copper', 12, 0.2),
  cyl(0, 0, 1.08, 0.12, 0.3, 'iron', 8),
  ...[0.22, 0.78].map((z) => cyl(0, 0, z, 0.57, 0.05, 'brass', 12)),
  ...corners(0.6, 0.6).map(([x, y]) => box(x, y, 0, 0.12, 0.12, 0.14, 'iron')),
  box(0, -0.54, 0.24, 0.34, 0.06, 0.28, 'iron'),
  box(0, -0.575, 0.29, 0.22, 0.02, 0.14, 'flame'),
  box(0, -0.55, 0.62, 0.2, 0.04, 0.12, 'white'),
  box(0.02, -0.575, 0.66, 0.1, 0.012, 0.02, 'red'),
]

const pew = () => [
  box(0, 0, 0.26, 1.5, 0.38, 0.07, 'wood'),
  box(0, 0.18, 0.32, 1.5, 0.06, 0.4, 'wood'),
  ...[-0.74, 0.74].map((x) => box(x, 0.02, 0, 0.08, 0.44, 0.5, 'wood_dark')),
]

const altar = () => [
  box(0, 0, 0, 1.2, 0.55, 0.6, 'stone'),
  box(0, 0, 0.59, 1.36, 0.66, 0.07, 'white'),
  box(0, -0.29, 0.12, 0.3, 0.04, 0.5, 'red'),
  box(0, 0.12, 0.655, 0.06, 0.05, 0.42, 'gold'),
  box(0, 0.12, 0.92, 0.26, 0.045, 0.06, 'gold'),
  ...candle(-0.48, 0.05, 0.655),
  ...candle(0.48, 0.05, 0.655),
]

const bust = () => [
  box(0, 0, 0, 0.36, 0.36, 0.08, 'stone_dark'),
  cyl(0, 0, 0.07, 0.12, 0.5, 'stone', 8),
  box(0, 0, 0.56, 0.34, 0.34, 0.06, 'stone_dark'),
  box(0, 0, 0.61, 0.32, 0.18, 0.16, 'white', [0.6, 0.9]),
  box(0, 0, 0.76, 0.17, 0.18, 0.2, 'white'),
  box(0, -0.1, 0.83, 0.04, 0.04, 0.05, 'white'),
]

const clock = () => [
  box(0, 0, 0, 0.42, 0.28, 0.12, 'wood_dark'),
  box(0, 0, 0.11, 0.32, 0.22, 0.72, 'wood'),
  box(0, -0.115, 0.2, 0.18, 0.012, 0.5, 'glass'),
  box(0, -0.125, 0.24, 0.03, 0.012, 0.32, 'brass'),
  cyl(0, -0.125, 0.2, 0.06, 0.1, 'gold', 8),
  box(0, 0, 0.82, 0.46, 0.3, 0.38, 'wood_dark'),
  box(0, -0.152, 0.87, 0.3, 0.012, 0.28, 'white'),
  box(0, -0.162, 1.0, 0.025, 0.01, 0.12, 'black'),
  box(0.04, -0.162, 1.0, 0.09, 0.01, 0.022, 'black'),
  box(0, 0, 1.19, 0.5, 0.32, 0.07, 'wood'),
]

// The emergency bell of the ballroom, on its pedestal.
const bell = () => [
  cyl(0, 0, 0, 0.55, 0.1, 'wood_dark', 12),
  cyl(0, 0, 0.09, 0.42, 0.14, 'wood', 12),
  cyl(0, 0, 0.22, 0.44, 0.03, 'gold', 12),
  ...[-0.32, 0.32].map((x) => box(x, 0, 0.23, 0.08, 0.08, 0.8, 'wood_dark')),
  box(0, 0, 1.0, 0.78, 0.1, 0.09, 'wood'),
  lathe([[0, 0], [0.27, 0], [0.23, 0.07], [0.18, 0.22], [0.14, 0.36], [0.05, 0.42], [0, 0.42]], 12, 'gold', 0.56),
  cyl(0, 0, 0.5, 0.05, 0.08, 'iron', 6),
  cyl(0, 0, 0.97, 0.03, 0.05, 'iron', 6),
]

// A trapdoor to the secret passages, flush with the floor.
const vent = () => [
  box(0, 0, 0, 0.9, 0.9, 0.03, 'iron'),
  box(0, 0, 0.012, 0.76, 0.76, 0.025, 'black'),
  ...[-0.26, -0.09, 0.09, 0.26].map((y) => box(0, y, 0.025, 0.76, 0.07, 0.025, 'steel')),
  ...corners(0.8, 0.8).map(([x, y]) => box(x, y, 0.02, 0.06, 0.06, 0.035, 'brass')),
]

const wireBox = () => [
  box(0, 0.1, 0, 0.12, 0.12, 0.45, 'iron'),
  box(0, 0.08, 0.4, 0.62, 0.2, 0.5, 'steel'),
  box(0, -0.025, 0.45, 0.5, 0.02, 0.4, 'black'),
  ...(['red', 'blue', 'flame', 'leaf'] as const).map((color, k) => box(0, -0.042, 0.5 + 0.09 * k, 0.4, 0.015, 0.035, color)),
]

const cardReader = () => [
  box(0, 0, 0, 0.45, 0.35, 0.62, 'wood_dark'),
  box(0, 0, 0.61, 0.52, 0.42, 0.06, 'wood'),
  box(0, 0.02, 0.665, 0.3, 0.2, 0.11, 'brass'),
  box(0, 0.02, 0.772, 0.24, 0.03, 0.012, 'black'),
  box(0.02, 0.02, 0.775, 0.17, 0.014, 0.13, 'cream'),
  box(-0.09, -0.09, 0.772, 0.04, 0.02, 0.012, 'leaf'),
]

const safe = () => [
  box(0, 0, 0.06, 0.66, 0.52, 0.66, 'iron'),
  box(0, -0.265, 0.12, 0.52, 0.03, 0.54, 'steel'),
  box(0.15, -0.29, 0.42, 0.14, 0.025, 0.14, 'brass'),
  box(-0.13, -0.29, 0.34, 0.04, 0.04, 0.2, 'brass'),
  ...corners(0.54, 0.4).map(([x, y]) => box(x, y, 0, 0.1, 0.1, 0.07, 'black')),
]

const butterfly = (x: number, y: number, z: number, color: Color) => [
  box(x - 0.045, y, z, 0.07, 0.015, 0.06, color),
  box(x + 0.045, y, z, 0.07, 0.015, 0.06, color),
  box(x, y, z - 0.01, 0.015, 0.02, 0.08, 'black'),
]

const butterflies = () => [
  ...table(0.6, 0.6, 0.42),
  box(0, 0, 0.485, 0.46, 0.46, 0.03, 'brass'),
  ...corners(0.42, 0.42).map(([x, y]) => box(x, y, 0.5, 0.025, 0.025, 0.46, 'brass')),
  cyl(0, 0, 0.95, 0.31, 0.18, 'brass', 4, 0.02),
  ...butterfly(-0.08, -0.06, 0.62, 'blue'),
  ...butterfly(0.09, 0.03, 0.76, 'flame'),
  ...butterfly(-0.02, 0.1, 0.85, 'red'),
]

const gramophone = () => {
  const horn = lathe([[0, 0], [0.035, 0], [0.06, 0.18], [0.12, 0.3], [0.24, 0.38], [0.2, 0.38], [0, 0.24]], 10, 'brass')
  return [
    ...table(0.6, 0.55, 0.42),
    box(0, 0, 0.485, 0.4, 0.4, 0.14, 'wood_dark'),
    cyl(0, 0, 0.62, 0.17, 0.02, 'black', 12),
    cyl(0, 0, 0.636, 0.05, 0.012, 'red', 8),
    move(rotate(horn, 35, 'X'), 0.12, 0.1, 0.66),
  ]
}

const trayTable = () => [
  ...table(0.75, 0.55, 0.5, 'wood', 'white'),
  box(0, 0, 0.58, 0.56, 0.38, 0.025, 'steel'),
  cyl(-0.14, 0, 0.6, 0.12, 0.11, 'steel', 10, 0.02),
  cyl(-0.14, 0, 0.7, 0.025, 0.03, 'gold', 6),
  ...[[0.1, -0.07], [0.18, 0.08]].map(([x, y]) => cyl(x!, y!, 0.6, 0.04, 0.11, 'glass', 6, 0.05)),
]

const mouseHole = () => [
  box(0, 0.25, 0, 0.8, 0.14, 0.5, 'wood_dark'),
  box(0, 0.17, 0, 0.84, 0.04, 0.1, 'wood'),
  box(0, 0.165, 0.46, 0.84, 0.05, 0.05, 'wood'),
  box(0, 0.17, 0.1, 0.2, 0.03, 0.16, 'black'),
  cyl(0, 0.17, 0.2, 0.1, 0.03, 'black', 8),
  box(-0.2, -0.12, 0, 0.26, 0.14, 0.03, 'wood_light'),
  box(-0.2, -0.12, 0.03, 0.2, 0.02, 0.02, 'steel'),
  box(-0.29, -0.12, 0.03, 0.02, 0.12, 0.02, 'steel'),
  cyl(0.2, -0.1, 0, 0.09, 0.08, 'flame', 3),
]

const clocheTable = () => [
  ...table(0.75, 0.6, 0.5, 'wood', 'white'),
  ...[-0.22, 0, 0.22].flatMap((x) => [
    cyl(x, 0, 0.57, 0.1, 0.015, 'steel', 10),
    cyl(x, 0, 0.585, 0.09, 0.1, 'steel', 10, 0.02),
    cyl(x, 0, 0.685, 0.02, 0.025, 'gold', 6),
  ]),
]

const CHAMPAGNE_LEVELS = [
  [[-0.16, -0.08], [0, -0.08], [0.16, -0.08], [-0.08, 0.08], [0.08, 0.08]],
  [[-0.08, 0], [0.08, 0]],
  [[0, 0]],
] as const

const champagneTower = () => [
  ...table(0.7, 0.6, 0.5, 'wood', 'white'),
  ...CHAMPAGNE_LEVELS.flatMap((glasses, level) => {
    const z = 0.58 + level * 0.13
    return glasses.flatMap(([x, y]) => [
      cyl(x, y, z, 0.035, 0.01, 'glass', 6),
      cyl(x, y, z + 0.01, 0.008, 0.06, 'glass', 4),
      cyl(x, y, z + 0.07, 0.025, 0.04, 'gold', 6, 0.06),
    ])
  }),
  cyl(0.24, 0.12, 0.58, 0.045, 0.2, 'green', 8),
  cyl(0.24, 0.12, 0.78, 0.018, 0.08, 'gold', 6),
]

const maskStand = () => [
  cyl(0, 0, 0, 0.18, 0.04, 'wood_dark', 8),
  cyl(0, 0, 0.04, 0.03, 0.62, 'brass', 6),
  box(0, 0, 0.62, 0.62, 0.04, 0.04, 'brass'),
  ...([[-0.22, 'red'], [0, 'blue'], [0.22, 'green']] as const).flatMap(([x, color]) => [
    box(x, -0.03, 0.66, 0.18, 0.03, 0.08, color),
    box(x - 0.045, -0.05, 0.69, 0.04, 0.01, 0.025, 'black'),
    box(x + 0.045, -0.05, 0.69, 0.04, 0.01, 0.025, 'black'),
    box(x, -0.03, 0.74, 0.02, 0.02, 0.05, 'gold'),
  ]),
]

const fuseBox = () => [
  box(0, 0.12, 0, 0.14, 0.12, 0.5, 'iron'),
  box(0, 0.08, 0.42, 0.66, 0.22, 0.56, 'iron'),
  box(0, -0.04, 0.47, 0.54, 0.025, 0.46, 'stone_dark'),
  ...Array.from({ length: 4 }, (_, k) => box(-0.18 + 0.12 * k, -0.065, 0.6, 0.06, 0.04, 0.17, 'black')),
  ...Array.from({ length: 4 }, (_, k) => box(-0.18 + 0.12 * k, -0.09, 0.7, 0.045, 0.035, 0.05, 'red')),
  box(0, -0.06, 0.84, 0.16, 0.02, 0.06, 'flame'),
]

const valve = () => {
  const wheel = lathe([[0.2, 0], [0.27, 0], [0.27, 0.05], [0.2, 0.05], [0.2, 0]], 10, 'red')
  const spokes = [box(0, 0, 0.012, 0.44, 0.04, 0.025, 'red'), box(0, 0, 0.012, 0.04, 0.44, 0.025, 'red'), cyl(0, 0, 0, 0.06, 0.07, 'gold', 8)]
  return [
    cyl(0, 0.12, 0, 0.11, 0.8, 'copper', 8),
    cyl(0, 0.12, 0.2, 0.14, 0.06, 'brass', 8),
    box(0, -0.04, 0.55, 0.08, 0.24, 0.08, 'iron'),
    ...[wheel, ...spokes].map((part) => move(rotate(part, 90, 'X'), 0, -0.16, 0.59)),
  ]
}

const bed = () => [
  box(0, 0, 0.1, 1.9, 0.9, 0.12, 'wood'),
  ...corners(1.8, 0.8).map(([x, y]) => box(x, y, 0, 0.09, 0.09, 0.16, 'wood_dark')),
  box(0, 0, 0.22, 1.8, 0.8, 0.14, 'cream'),
  box(0.22, 0, 0.36, 1.35, 0.84, 0.05, 'red'),
  box(-0.58, 0, 0.36, 0.3, 0.7, 0.07, 'white'),
  box(-0.93, 0, 0.1, 0.07, 0.94, 0.62, 'wood_dark'),
  box(0.93, 0, 0.1, 0.05, 0.94, 0.3, 'wood_dark'),
]

export const MODELS: Record<string, () => Part[]> = {
  bed,
  bell,
  vent,
  'wire-box': wireBox,
  'card-reader': cardReader,
  safe,
  butterflies,
  gramophone,
  'tray-table': trayTable,
  'mouse-hole': mouseHole,
  'cloche-table': clocheTable,
  'champagne-tower': champagneTower,
  'mask-stand': maskStand,
  'fuse-box': fuseBox,
  valve,
  'dining-table': diningTable,
  table: () => [...table(0.85, 0.85), ...candle(0, 0, 0.57)],
  chair,
  armchair: () => armchair(),
  sofa: () => armchair(1.5, 'red'),
  bookshelf,
  desk,
  'painting-portrait': () => painting('night', 'wood_dark', 'portrait'),
  'painting-landscape': () => painting('sky', 'leaf', 'landscape'),
  plant,
  candelabra,
  'rug-red': () => rug(2.8, 1.9, 'red_dark'),
  'rug-green': () => rug(1.9, 1.9, 'green'),
  fireplace,
  piano,
  counter,
  stove,
  barrel,
  boiler,
  pew,
  altar,
  bust,
  clock,
}
