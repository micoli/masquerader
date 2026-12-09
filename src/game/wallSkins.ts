import * as THREE from 'three'
import type { WallSkin } from '../shared/building/buildingSchema'

const SIZE = 128
const MORTAR = '#7d7d7d'

interface Skin {
  colors: THREE.Color[]
  pattern?: (ctx: CanvasRenderingContext2D) => void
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

const SKINS: Record<WallSkin, Skin> = {
  plaster: { colors: [new THREE.Color(0xc9b79c)] },
  stone: { colors: [0x9c958a, 0x8f897f, 0xa69f92].map((hex) => new THREE.Color(hex)), pattern: stones },
  brick: { colors: [0xa0523d, 0x93493a, 0xab5d45].map((hex) => new THREE.Color(hex)), pattern: bricks },
}

const textures = new Map<WallSkin, THREE.Texture>()

const textureOf = (skin: WallSkin): THREE.Texture | null => {
  const { pattern } = SKINS[skin]
  if (!pattern) return null
  const cached = textures.get(skin)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  pattern(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  textures.set(skin, texture)
  return texture
}

// Neighbouring wall cells get different tints, so a wall does not look like one flat block.
export const wallColor = (skin: WallSkin, x: number, y: number) => {
  const { colors } = SKINS[skin]
  return colors[(x * 7 + y * 13) % colors.length]
}

export const wallMaterial = (skin: WallSkin) => new THREE.MeshStandardMaterial({ map: textureOf(skin) })
