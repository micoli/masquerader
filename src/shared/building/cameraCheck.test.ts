import { describe, expect, it } from 'vitest'
import { checkBuilding } from './buildingCheck'
import type { BuildingJson } from './buildingSchema'
import manor from './buildings/manor.json'

const base = manor as unknown as BuildingJson
const [camera, other] = base.cameras!

const issues = (changes: Partial<BuildingJson>) => checkBuilding({ ...base, ...changes }).join(' | ')

describe('cameras and screens', () => {
  it('are optional together', () => {
    expect(issues({ cameras: [], screens: [] })).toBe('')
    expect(issues({ screens: [] })).toContain('Cameras need a screen')
    expect(issues({ cameras: [] })).toContain('A screen needs a camera')
  })

  it('refuses a shared index, an unknown room or sweep', () => {
    expect(issues({ cameras: [camera!, { ...other!, index: camera!.index }] })).toContain('same index')
    expect(issues({ cameras: [{ ...camera!, room: 'cellar' }] })).toContain('unknown room')
    expect(issues({ cameras: [{ ...camera!, sweep: 45 }] })).toContain('must sweep')
  })

  it('refuses a screen nobody can stand in front of', () => {
    expect(issues({ screens: [{ x: 0, y: 0 }] })).toContain('outside every room')
  })
})
