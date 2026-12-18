import * as capes from './accessories/capes.ts'
import * as gloves from './accessories/gloves.ts'
import { bicorne, cavalier, jester, topHat, tricorn } from './accessories/hats.ts'
import * as horror from './accessories/horror.ts'
import { cat, domino, feathered, venetian } from './accessories/masks.ts'
import * as scienceFiction from './accessories/science-fiction.ts'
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
  'mask-visor': scienceFiction.visor,
  'mask-helmet': scienceFiction.helmet,
  'mask-goggles': scienceFiction.goggles,
  'mask-respirator': scienceFiction.respirator,
  'hat-headset': scienceFiction.headset,
  'hat-antenna': scienceFiction.antenna,
  'hat-crew-cap': scienceFiction.crewCap,
  'cape-jetpack': scienceFiction.jetpack,
  'cape-mantle': scienceFiction.mantle,
  'gloves-tech': scienceFiction.tech,
  'gloves-power': scienceFiction.power,
  'mask-hood': horror.hood,
  'mask-gas-mask': horror.gasMask,
  'mask-skull': horror.skull,
  'mask-tentacles': horror.tentacles,
  'hat-horns': horror.horns,
  'hat-sou-wester': horror.souwester,
  'hat-crown': horror.crown,
  'cape-robe': horror.robe,
  'cape-sea-cloak': horror.seaCloak,
  'gloves-claws': horror.claws,
  'gloves-wraps': horror.wraps,
}
