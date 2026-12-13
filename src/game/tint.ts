import type * as THREE from 'three'
import { type Outfit, TINTS } from '../shared/core/outfit'
import { CLOTHES, PALETTE_COLUMNS, PALETTE_ROWS } from './silhouettes'

const cache = new Map<string, THREE.Texture>()

// The palette of a silhouette with its clothes cells painted, shared by everyone wearing the same.
export const tintedPalette = (palette: THREE.Texture, { silhouette, tints }: Outfit): THREE.Texture => {
  const key = `${silhouette}|${tints.main}|${tints.second}`
  const cached = cache.get(key)
  if (cached) return cached
  const image = palette.image as CanvasImageSource & { width: number; height: number }
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const context = canvas.getContext('2d')!
  context.drawImage(image, 0, 0)
  const cellWidth = image.width / PALETTE_COLUMNS
  const cellHeight = image.height / PALETTE_ROWS
  const paint = (cell: number, color: string) => {
    context.fillStyle = color
    context.fillRect((cell % PALETTE_COLUMNS) * cellWidth, Math.floor(cell / PALETTE_COLUMNS) * cellHeight, cellWidth, cellHeight)
  }
  const cells = CLOTHES[silhouette]
  paint(cells.main, TINTS[tints.main])
  paint(cells.second, TINTS[tints.second])
  const tinted = palette.clone()
  tinted.image = canvas
  tinted.needsUpdate = true
  cache.set(key, tinted)
  return tinted
}
