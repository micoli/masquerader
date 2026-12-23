import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { MODEL_SIZES, sizeOf } from './geometry'

const BUILDING_FILES = Object.values(
  import.meta.glob<BuildingJson>('../../../src/shared/building/buildings/*.json', { eager: true, import: 'default' }),
)

describe('furniture footprints', () => {
  it.each(BUILDING_FILES)('turns with its model in $id', ({ furnishings }) => {
    const askew = furnishings.filter((item) => {
      if (item.kind !== 'furniture' || !MODEL_SIZES[item.model]) return false
      const [width, height] = sizeOf(item.model, item.turn)
      return (item.width ?? 1) !== width || (item.height ?? 1) !== height
    })
    expect(askew).toEqual([])
  })
})
