import { describe, expect, it } from 'vitest'
import { checkBuilding } from './buildingCheck'
import type { BuildingJson } from './buildingSchema'
import manor from './buildings/manor.json'

const base = manor as unknown as BuildingJson

describe('checkBuilding', () => {
  it('accepts the manor', () => {
    expect(checkBuilding(base)).toEqual([])
  })

  it('reports tasks that cannot add up to the workload', () => {
    const broken: BuildingJson = { ...base, templates: base.templates.slice(0, 1) }
    expect(checkBuilding(broken).join('\n')).toContain('points')
  })

  it('reports a station that points at an unknown room', () => {
    const broken = { ...base, passages: [[{ room: 'attic' }]] }
    expect(checkBuilding(broken)[0]).toContain('attic')
  })

  it('reports furniture that blocks a station', () => {
    const [station] = base.templates[0]!.stations
    const { x, y } = { x: base.rooms[station!.room]!.x + 1, y: base.rooms[station!.room]!.y + 1 }
    const broken: BuildingJson = {
      ...base,
      furnishings: [...base.furnishings, { kind: 'furniture', model: 'barrel', x, y }],
    }
    expect(checkBuilding(broken).join('\n')).toMatch(/blocked/i)
  })

  it('reports a room walled off from the spawn', () => {
    const broken: BuildingJson = { ...base, corridors: base.corridors.filter((_, i) => i !== 0 && i !== 2) }
    expect(checkBuilding(broken).join('\n')).toContain('cannot be reached')
  })
})
