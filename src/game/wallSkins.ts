import * as THREE from 'three'
import type { WallSkin } from '../shared/building/buildingSchema'
import { canvasTexture } from './canvasTexture'

const SIZE = 128
const MORTAR = '#7d7d7d'

interface Skin {
  colors: THREE.Color[]
  pattern?: (ctx: CanvasRenderingContext2D) => void
  floor?: [THREE.Color, THREE.Color]
}

const shade = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, seed: number) => {
  const light = 225 + ((seed * 37) % 30)
  ctx.fillStyle = `rgb(${light}, ${light}, ${light})`
  ctx.fillRect(x, y, width, height)
}

const stones = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = MORTAR
  ctx.fillRect(0, 0, SIZE, SIZE)
  const rows = [0, 30, 62, 96, SIZE]
  rows.slice(0, -1).forEach((top, row) => {
    const height = rows[row + 1] - top
    const cuts = row % 2 ? [0, 44, 98, SIZE] : [0, 26, 74, SIZE]
    cuts.slice(0, -1).forEach((left, column) => shade(ctx, left + 2, top + 2, cuts[column + 1] - left - 4, height - 4, row * 3 + column))
  })
}

const bricks = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = MORTAR
  ctx.fillRect(0, 0, SIZE, SIZE)
  const height = SIZE / 8
  for (let row = 0; row < 8; row++) {
    const offset = row % 2 ? -SIZE / 4 : 0
    for (let column = 0; column < 3; column++) {
      shade(ctx, offset + column * (SIZE / 2) + 1.5, row * height + 1.5, SIZE / 2 - 3, height - 3, row * 5 + column)
    }
  }
}

const leaves = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = '#4d6b3a'
  ctx.fillRect(0, 0, SIZE, SIZE)
  for (let i = 0; i < 90; i++) {
    const light = 200 + ((i * 53) % 55)
    ctx.fillStyle = `rgb(${light}, ${light}, ${light})`
    ctx.beginPath()
    ctx.arc((i * 37) % SIZE, (i * 61) % SIZE, 5 + (i % 4), 0, Math.PI * 2)
    ctx.fill()
  }
}

const planks = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = MORTAR
  ctx.fillRect(0, 0, SIZE, SIZE)
  const height = SIZE / 6
  for (let row = 0; row < 6; row++) shade(ctx, 0, row * height + 1.5, SIZE, height - 3, row * 7)
}

const panels = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = MORTAR
  ctx.fillRect(0, 0, SIZE, SIZE)
  const half = SIZE / 2
  for (let row = 0; row < 2; row++) {
    for (let column = 0; column < 2; column++) {
      shade(ctx, column * half + 3, row * half + 3, half - 6, half - 6, row * 2 + column)
      ctx.fillStyle = MORTAR
      ;[8, half - 12].forEach((dx) => [8, half - 12].forEach((dy) => ctx.fillRect(column * half + dx, row * half + dy, 4, 4)))
    }
  }
}

const shards = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = '#707070'
  ctx.fillRect(0, 0, SIZE, SIZE)
  for (let i = 0; i < 14; i++) {
    const light = 150 + ((i * 41) % 90)
    const [x, y] = [(i * 53) % SIZE, (i * 29) % SIZE]
    ctx.fillStyle = `rgb(${light}, ${light}, ${light})`
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 26 + (i % 5) * 4, y + 8)
    ctx.lineTo(x + 12, y + 30 + (i % 3) * 6)
    ctx.closePath()
    ctx.fill()
  }
}

const SKINS: Record<WallSkin, Skin> = {
  plaster: { colors: [new THREE.Color(0xc9b79c)] },
  stone: { colors: [0x9c958a, 0x8f897f, 0xa69f92].map((hex) => new THREE.Color(hex)), pattern: stones },
  brick: { colors: [0xa0523d, 0x93493a, 0xab5d45].map((hex) => new THREE.Color(hex)), pattern: bricks },
  hedge: { colors: [0x3f7a35, 0x367030, 0x468540].map((hex) => new THREE.Color(hex)), pattern: leaves },
  hull: {
    colors: [0x9ea4aa, 0x949aa0, 0xa8aeb4].map((hex) => new THREE.Color(hex)),
    floor: [new THREE.Color(0xb08d5e), new THREE.Color(0xa3815a)],
  },
  panel: {
    colors: [0x7d93ab, 0x738aa3, 0x889db3].map((hex) => new THREE.Color(hex)),
    pattern: panels,
    floor: [new THREE.Color(0x4b5a6a), new THREE.Color(0x435260)],
  },
  obsidian: {
    colors: [0x2f2638, 0x281f31, 0x372d41].map((hex) => new THREE.Color(hex)),
    pattern: shards,
    floor: [new THREE.Color(0x2a2233), new THREE.Color(0x231c2b)],
  },
  wood: { colors: [0x8a5a35, 0x7d4f2e, 0x956440].map((hex) => new THREE.Color(hex)), pattern: planks },
}

const FLOOR_COLORS: [THREE.Color, THREE.Color] = [new THREE.Color(0x8a5a3b), new THREE.Color(0x7a4e33)]

const textures = new Map<WallSkin, THREE.Texture>()

const textureOf = (skin: WallSkin): THREE.Texture | null => {
  const { pattern } = SKINS[skin]
  if (!pattern) return null
  const cached = textures.get(skin)
  if (cached) return cached
  const texture = canvasTexture(SIZE, pattern)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  textures.set(skin, texture)
  return texture
}

// Neighbouring wall cells get different tints, so a wall does not look like one flat block.
export const wallColor = (skin: WallSkin, x: number, y: number) => {
  const { colors } = SKINS[skin]
  return colors[(x * 7 + y * 13) % colors.length]
}

export const wallMaterial = (skin: WallSkin) => new THREE.MeshStandardMaterial({ map: textureOf(skin) })

// The tops of the walls are plain, in the colour of the building's walls.
export const capColor = (skin: WallSkin) => SKINS[skin].colors[0]!

export const floorColor = (skin: WallSkin, x: number, y: number) => (SKINS[skin].floor ?? FLOOR_COLORS)[(x + y) % 2]
