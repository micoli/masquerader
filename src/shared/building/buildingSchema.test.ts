import { describe, expect, it } from 'vitest'
import { FLOOR_TEXTURES, SKINS_OF_UNIVERSE, UNIVERSES, WALL_SKINS } from './buildingSchema'

describe('skins of a universe', () => {
  it('offers every wall skin in at least one universe', () => {
    const offered = UNIVERSES.flatMap((universe) => SKINS_OF_UNIVERSE[universe].walls)
    expect(WALL_SKINS.filter((skin) => !offered.includes(skin))).toEqual([])
  })

  it('offers every floor texture in at least one universe', () => {
    const offered = UNIVERSES.flatMap((universe) => SKINS_OF_UNIVERSE[universe].floors)
    expect(FLOOR_TEXTURES.filter((texture) => !offered.includes(texture))).toEqual([])
  })
})
