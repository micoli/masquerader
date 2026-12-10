import * as capes from './accessories/capes.ts'
import * as gloves from './accessories/gloves.ts'
import { bicorne, cavalier, jester, topHat, tricorn } from './accessories/hats.ts'
import { cat, domino, feathered, venetian } from './accessories/masks.ts'
import type { Part } from './mesh.ts'

export const ACCESSORIES: Record<string, () => Part[]> = {
  'mask-domino': domino,
  'mask-venetian': venetian,
  'mask-feathered': feathered,
  'mask-cat': cat,
  'hat-tricorn': tricorn,
  'hat-top-hat': topHat,
  'hat-bicorne': bicorne,
  'hat-jester': jester,
  'hat-cavalier': cavalier,
  'gloves-short': gloves.short,
  'gloves-gauntlet': gloves.gauntlet,
  'gloves-opera': gloves.opera,
  'cape-short': capes.short,
  'cape-long': capes.long,
  'cape-collared': capes.collared,
}
