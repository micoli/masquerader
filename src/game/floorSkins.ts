import type * as THREE from 'three'
import type { FloorTexture } from '../shared/building/buildingSchema'
import { canvasTexture } from './canvasTexture'

// One texture covers one cell, so every pattern has to tile.
const SIZE = 128

type Pattern = (ctx: CanvasRenderingContext2D) => void

const fill = (ctx: CanvasRenderingContext2D, color: string, x = 0, y = 0, width = SIZE, height = SIZE) => {
  ctx.fillStyle = color
  ctx.fillRect(x, y, width, height)
}

const speckles = (ctx: CanvasRenderingContext2D, colors: string[], count: number, width: number, height: number) => {
  for (let i = 0; i < count; i++) {
    fill(ctx, colors[i % colors.length]!, (i * 37) % (SIZE - width), (i * 61 + i * i) % (SIZE - height), width, height)
  }
}

const parquet: Pattern = (ctx) => {
  fill(ctx, '#5c3a22')
  const tones = ['#9a6a42', '#8a5a35', '#a5744a', '#916139']
  const height = SIZE / 4
  for (let row = 0; row < 4; row++) {
    const joint = ((row * 3 + 1) % 4) * (SIZE / 4)
    fill(ctx, tones[row]!, 0, row * height + 1, SIZE, height - 2)
    fill(ctx, '#5c3a22', joint, row * height, 2, height)
  }
}

const quarters = (ctx: CanvasRenderingContext2D, joint: string, tones: [string, string], gap: number) => {
  fill(ctx, joint)
  const half = SIZE / 2
  for (let i = 0; i < 4; i++) {
    const [column, row] = [i % 2, Math.floor(i / 2)]
    fill(ctx, tones[(column + row) % 2]!, column * half + gap, row * half + gap, half - 2 * gap, half - 2 * gap)
  }
}

const stone: Pattern = (ctx) => {
  fill(ctx, '#55524d')
  const slabs = [
    [0, 0, 74, 56],
    [74, 0, 54, 56],
    [0, 56, 46, 72],
    [46, 56, 82, 72],
  ]
  const tones = ['#948f86', '#86817a', '#8d887f', '#9a958c']
  slabs.forEach(([x, y, width, height], i) => fill(ctx, tones[i]!, x! + 2, y! + 2, width! - 4, height! - 4))
}

const carpet: Pattern = (ctx) => {
  fill(ctx, '#7d2833')
  speckles(ctx, ['#8b3140', '#6f202b'], 420, 3, 3)
}

const grass: Pattern = (ctx) => {
  fill(ctx, '#4c7a38')
  speckles(ctx, ['#5d9046', '#3f6a2e', '#699a4c'], 300, 2, 7)
}

const metal: Pattern = (ctx) => {
  fill(ctx, '#5f666d')
  fill(ctx, '#868e96', 3, 3, SIZE - 6, SIZE - 6)
  ;[10, SIZE - 16].forEach((x) => [10, SIZE - 16].forEach((y) => fill(ctx, '#4a5056', x, y, 6, 6)))
}

const grating: Pattern = (ctx) => {
  fill(ctx, '#1d2227')
  const step = SIZE / 8
  for (let i = 0; i < 8; i++) {
    fill(ctx, '#6b747c', i * step, 0, 3, SIZE)
    fill(ctx, '#6b747c', 0, i * step, SIZE, 3)
  }
}

const ritual: Pattern = (ctx) => {
  fill(ctx, '#2a2230')
  const half = SIZE / 2
  ctx.strokeStyle = '#8a3040'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(half, half, half - 14, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(half, half, 14, 0, Math.PI * 2)
  ctx.stroke()
  ;[0, 1, 2, 3].forEach((i) => fill(ctx, '#8a3040', i % 2 ? 0 : half - 2, i % 2 ? half - 2 : 0, i % 2 ? 22 : 4, i % 2 ? 4 : 22))
}

const PATTERNS: Record<FloorTexture, Pattern> = {
  parquet,
  tiles: (ctx) => quarters(ctx, '#8d8578', ['#d8d0c0', '#cfc6b4'], 2),
  checker: (ctx) => quarters(ctx, '#2b2a2e', ['#e6e1d6', '#2b2a2e'], 0),
  stone,
  carpet,
  grass,
  metal,
  grating,
  ritual,
}

const textures = new Map<FloorTexture, THREE.Texture>()

export const floorTexture = (name: FloorTexture): THREE.Texture => {
  const cached = textures.get(name)
  if (cached) return cached
  const texture = canvasTexture(SIZE, PATTERNS[name])
  textures.set(name, texture)
  return texture
}
