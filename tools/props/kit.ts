import { box as boxPart, lathe as lathePart, type Part, prism, type Vec3 } from './mesh.ts'
import { Palette } from './palette.ts'

// Units are map cells, Z up, front on -Y; each model is centred on its cell and stands on z = 0.
export const palette = new Palette([
  ['wood', '#a56d40', 0, 0.8],
  ['wood_dark', '#6e442a', 0, 0.8],
  ['wood_light', '#b98656', 0, 0.8],
  ['red', '#9c2630', 0, 0.9],
  ['rug_red', '#b8404c', 0, 0.9],
  ['green', '#2f6b4a', 0, 0.9],
  ['blue', '#2f4f8f', 0, 0.9],
  ['cream', '#eadfc6', 0, 0.9],
  ['white', '#f4f4f0', 0, 0.5],
  ['black', '#1d1b22', 0, 0.4],
  ['gold', '#e8b93f', 0.15, 0.4],
  ['brass', '#c99b45', 0.15, 0.35],
  ['copper', '#c9784a', 0.15, 0.4],
  ['steel', '#b4bbc5', 0.15, 0.35],
  ['iron', '#62646e', 0.1, 0.5],
  ['stone', '#b9b2a4', 0, 0.9],
  ['stone_dark', '#8c8678', 0, 0.9],
  ['leaf', '#4f9a46', 0, 0.8],
  ['pot', '#c26238', 0, 0.8],
  ['flame', '#ffc24a', 0, 0.5, 1.5],
  ['glass', '#bfe6f2', 0, 0.2],
  ['sky', '#8fc4e8', 0, 0.9],
  ['skin', '#e8bd95', 0, 0.8],
  ['night', '#252a4a', 0, 0.9],
  ['rug_green', '#5ea67a', 0, 0.9],
])

export type Color = Parameters<typeof palette.index>[0]
export type Profile = readonly (readonly [number, number])[]

export const box = (x: number, y: number, z: number, sx: number, sy: number, sz: number, color: Color, taper?: readonly [number, number]) =>
  boxPart([sx, sy, sz], [x, y, z], palette.index(color), taper)

export const cyl = (x: number, y: number, z: number, r: number, h: number, color: Color, sides = 10, top?: number) =>
  prism(sides, r, h, [x, y, z], palette.index(color), top)

export const lathe = (profile: Profile, segments: number, color: Color, z = 0) =>
  lathePart(profile, segments, [0, 0, z], palette.index(color))

export const corners = (w: number, d: number) => [-1, 1].flatMap((sx) => [-1, 1].map((sy) => [(sx * w) / 2, (sy * d) / 2] as const))

export const table = (w: number, d: number, h = 0.5, top: Color = 'wood', cloth?: Color): Part[] => [
  box(0, 0, h, w, d, 0.07, top),
  ...corners(w - 0.16, d - 0.16).map(([x, y]) => box(x, y, 0, 0.08, 0.08, h + 0.01, 'wood_dark')),
  ...(cloth ? [box(0, 0, h + 0.065, w * 0.55, d + 0.03, 0.015, cloth)] : []),
]

export const animated = (name: string, pivot: Vec3, parts: readonly Part[]): Part[] =>
  parts.map((part) => ({ ...part, node: { name, pivot } }))

// Parts the game paints at load time: with the player's colour, or with their second tint.
export const recoloured = (name: 'colour' | 'tint', parts: readonly Part[]): Part[] =>
  parts.map((part) => ({ ...part, node: { name, pivot: [0, 0, 0] } }))

// An empty node marking where the game attaches an effect, such as steam.
export const marker = (name: string, pivot: Vec3): Part => ({ vertices: [], faces: [], color: 0, node: { name, pivot } })

export const flame = (x: number, y: number, z: number, r: number, h: number, sides = 5, top = 0.002) =>
  animated('flame', [x, y, z], [cyl(x, y, z, r, h, 'flame', sides, top)])

export const wax = (x: number, y: number, z: number) => cyl(x, y, z, 0.025, 0.1, 'cream', 6)

export const candle = (x: number, y: number, z: number) => [wax(x, y, z), ...flame(x, y, z + 0.098, 0.022, 0.06)]
