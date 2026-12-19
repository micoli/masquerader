import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { UNIVERSES } from '../building/buildingSchema'
import { BOT_NAMES } from './identity'
import { botWardrobe, CATALOGS, READY_MADE, randomOutfit, sanitizeOutfit } from './outfit'
import { wearing } from './outfit.fixture'

const ACCESSORIES = resolve(import.meta.dirname, '../../../public/models/accessories')

const modelsOf = (universe: (typeof UNIVERSES)[number]) => {
  const { masks, hats, gloves, capes } = CATALOGS[universe]
  return [
    ...masks.map((id) => `mask-${id}`),
    ...hats.map((id) => `hat-${id}`),
    ...gloves.map((id) => `gloves-${id}`),
    ...capes.map((id) => `cape-${id}`),
  ]
}

describe.each(UNIVERSES)('the catalogue of %s', (universe) => {
  it('has a model for every accessory', () => {
    const missing = modelsOf(universe).filter((name) => !existsSync(resolve(ACCESSORIES, `${name}.glb`)))
    expect(missing).toEqual([])
  })

  it('has masks that carry the colour of the player', () => {
    const plain = CATALOGS[universe].masks.filter((id) => !readFileSync(resolve(ACCESSORIES, `mask-${id}.glb`)).includes('"colour"'))
    expect(plain).toEqual([])
  })

  it('offers enough accessories', () => {
    const { masks, hats, gloves, capes } = CATALOGS[universe]
    expect([
      masks.length >= (universe === 'horror' ? 0 : 4),
      hats.length >= 3,
      gloves.length >= (universe === 'horror' ? 1 : 2),
      capes.length >= 2,
    ]).toEqual([true, true, true, true])
  })

  it('has a valid ready-made outfit for every bot name', () => {
    expect(READY_MADE[universe]).toHaveLength(BOT_NAMES.length)
    READY_MADE[universe].forEach((outfit) => expect(sanitizeOutfit(outfit, wearing('none'), universe)).toEqual(outfit))
  })

  it('draws random outfits that stay inside the catalog', () => {
    for (let draw = 0; draw < 50; draw++) {
      const outfit = randomOutfit(universe)
      expect(sanitizeOutfit(outfit, wearing('none'), universe)).toEqual(outfit)
    }
  })
})

describe('accessories of another universe', () => {
  it('are refused', () => {
    const fallback = READY_MADE.horror[0]
    expect(sanitizeOutfit({ ...fallback, mask: 'visor' }, fallback, 'horror').mask).toBe(fallback.mask)
    expect(sanitizeOutfit({ ...fallback, mask: 'visor' }, wearing('none'), 'horror').mask).toBeNull()
  })
})

describe('the wardrobe of a bot', () => {
  it('has the ready-made outfit of its rank in every universe', () => {
    const wardrobe = botWardrobe(BOT_NAMES[2])!
    UNIVERSES.forEach((universe) => expect(wardrobe[universe]).toEqual(READY_MADE[universe][2]))
  })

  it('is unknown for a name that is not a bot name', () => {
    expect(botWardrobe('Nobody')).toBeNull()
  })
})
