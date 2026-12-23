import { describe, expect, it } from 'vitest'
import { compile, fromJson } from './building'
import { checkBuilding, snags } from './buildingCheck'
import type { BuildingJson } from './buildingSchema'
import manor from './buildings/manor.json'
import { frontOf } from './furnish'

const base = manor as unknown as BuildingJson

describe('checkBuilding', () => {
  it('accepts the manor', () => {
    expect(checkBuilding(base)).toEqual([])
  })

  it('accepts a rectangle whose sides lie on half cells', () => {
    const library = base.rooms.library as { x: number; y: number; width: number; height: number }
    const half: BuildingJson = { ...base, rooms: { ...base.rooms, library: { ...library, width: library.width - 0.5 } } }
    expect(() => checkBuilding(half)).not.toThrow()
    expect(checkBuilding(half).join('\n')).not.toMatch(/outside every room|overlap/)
  })

  it('reports an unknown universe', () => {
    const broken = { ...base, universe: 'western' } as unknown as BuildingJson
    expect(checkBuilding(broken).join('\n')).toContain('Unknown universe "western"')
  })

  it('reports a model that belongs to another universe', () => {
    const broken: BuildingJson = { ...base, furnishings: [{ kind: 'furniture', model: 'server-rack', x: 0, y: 0 }] }
    expect(checkBuilding(broken)).toContain('The model "server-rack" does not belong to the historical universe')
  })

  it('reports tasks that cannot add up to the workload', () => {
    const broken: BuildingJson = { ...base, templates: base.templates.slice(0, 1) }
    expect(checkBuilding(broken).join('\n')).toContain('points')
  })

  it('reports a vent that stands outside every room', () => {
    const broken = { ...base, passages: [[{ x: 0, y: 0 }]] }
    expect(checkBuilding(broken)[0]).toContain('outside every room')
  })

  it('reports furniture that blocks a station', () => {
    const [station] = base.templates[0]!.stations
    const front = frontOf((station as { turn?: number }).turn)
    const { x, y } = { x: station!.x + front.x, y: station!.y + front.y }
    const broken: BuildingJson = {
      ...base,
      furnishings: [...base.furnishings, { kind: 'furniture', model: 'barrel', x, y }],
    }
    expect(checkBuilding(broken).join('\n')).toMatch(/blocked/i)
  })

  it('reports a polygon that crosses itself', () => {
    const bow = {
      points: [
        [8, 6],
        [20, 14],
        [20, 6],
        [8, 14],
      ] as [number, number][],
    }
    const broken: BuildingJson = { ...base, rooms: { ...base.rooms, hall: bow } }
    expect(checkBuilding(broken).join('\n')).toContain('crosses itself')
  })

  it('reports rooms that overlap', () => {
    const broken: BuildingJson = { ...base, rooms: { ...base.rooms, extra: { ...(base.rooms.library as object), x: 2 } as never } }
    expect(checkBuilding(broken).join('\n')).toContain('overlap')
  })

  it('reports a room walled off from the spawn', () => {
    const broken: BuildingJson = { ...base, corridors: base.corridors.filter((_, i) => i !== 0 && i !== 2) }
    expect(checkBuilding(broken).join('\n')).toContain('cannot be reached')
  })

  it('finds the corner of a slanted doorway a bot gets caught on', () => {
    const slanted: BuildingJson = {
      ...base,
      spawnRoom: 'archive',
      rooms: {
        archive: {
          points: [
            [4.87, 15.01],
            [6.37, 6.46],
            [9.98, 3.87],
            [14.4, 3.54],
            [17.83, 6.41],
            [19.17, 14.43],
            [13.73, 17.53],
          ],
        },
      },
      corridors: [
        {
          points: [
            [17.87, 9.07],
            [18.39, 12.22],
            [26.33, 10.9],
            [25.8, 7.74],
          ],
        },
      ],
      doors: [],
      templates: [],
      passages: [],
      sabotage: { lights: [], boiler: [], communications: [] },
      furnishings: [],
      cameras: [],
      screens: [],
    }
    expect(snags(compile(fromJson(slanted)))).toContainEqual({ x: 18, y: 12 })
    expect(snags(compile(fromJson(base)))).toEqual([])
  })
})
