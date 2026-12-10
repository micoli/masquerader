import { cat, domino, feathered, venetian } from './accessories/masks.ts'
import type { Part } from './mesh.ts'

export const ACCESSORIES: Record<string, () => Part[]> = {
  'mask-domino': domino,
  'mask-venetian': venetian,
  'mask-feathered': feathered,
  'mask-cat': cat,
}
