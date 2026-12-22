import { describe, expect, it } from 'vitest'
import { BUILDINGS, compile, fromJson } from './building'
import type { BuildingJson } from './buildingSchema'
import blank from './buildings/manor.json'
import { areaOf, cellIn, cellsOf, middleOf, polygonProblems, selfIntersects } from './geometry'
import { locate } from './locate'

const L = areaOf({
  points: [
    [2, 2],
    [8, 2],
    [8, 5],
    [5, 5],
    [5, 8],
    [2, 8],
  ],
})
const pts = (...list: [number, number][]) => list.map(([x, y]) => ({ x, y }))

describe('polygon area', () => {
  it('takes the bounding box of its vertices', () => {
    expect(L).toMatchObject({ x: 2, y: 2, width: 6, height: 6 })
  })

  it('owns the cells whose centre is inside, border included', () => {
    expect(cellIn(L, 6, 2)).toBe(true)
    expect(cellIn(L, 6, 6)).toBe(false)
    expect(cellsOf(L)).toHaveLength(18 + 9)
  })

  it('keeps a rectangle as it is', () => {
    const rect = { x: 1, y: 1, width: 3, height: 2 }
    expect(areaOf(rect)).toBe(rect)
    expect(cellsOf(rect)).toHaveLength(6)
  })

  it('stands on a cell of the L when the centre of its box falls on the notch', () => {
    const point = middleOf(L)
    expect(cellIn(L, Math.floor(point.x), Math.floor(point.y))).toBe(true)
  })

  it('cuts a diagonal by the cell centres', () => {
    const triangle = areaOf({
      points: [
        [0, 0],
        [4, 0],
        [0, 4],
      ],
    })
    const owned = cellsOf(triangle).map(({ x, y }) => `${x},${y}`)
    expect(owned).toHaveLength(10)
    expect(owned).toContain('3,0')
    expect(owned).not.toContain('3,1')
  })
})

describe('polygonProblems', () => {
  it('accepts a simple polygon', () => {
    expect(polygonProblems(pts([0, 0], [4, 0], [4, 2.5]))).toEqual([])
  })

  it('refuses a vertex finer than a hundredth, a flat polygon, a missing vertex and a bow tie', () => {
    expect(polygonProblems(pts([0, 0], [4, 0], [4, 2.345])).join()).toContain('hundredth')
    expect(polygonProblems(pts([0, 0], [4, 0], [8, 0])).join()).toContain('no area')
    expect(polygonProblems(pts([0, 0], [4, 0])).join()).toContain('three')
    expect(selfIntersects(pts([0, 0], [4, 4], [4, 0], [0, 4]))).toBe(true)
    expect(selfIntersects(pts([2, 2], [8, 2], [8, 5], [5, 5], [5, 8], [2, 8]))).toBe(false)
  })
})

describe('a building with an L-shaped room', () => {
  const json = { ...(blank as unknown as BuildingJson), screens: [] }
  const building = compile(
    fromJson({
      ...json,
      spawnRoom: 'hall',
      rooms: {
        hall: {
          points: [
            [2, 2],
            [8, 2],
            [8, 5],
            [5, 5],
            [5, 8],
            [2, 8],
          ],
        },
      },
      corridors: [],
      templates: [],
      passages: [],
      sabotage: { lights: [], boiler: [], communications: [] },
      furnishings: [],
    }),
  )

  it('floors the L only', () => {
    expect(building.floor.filter(Boolean)).toHaveLength(27)
  })

  it('spawns inside the L', () => {
    expect(locate(building, building.spawn)).toEqual({ room: 'hall' })
  })

  it('does not locate a point in the notch', () => {
    expect(locate(building, { x: 6.5, y: 6.5 })).toBeNull()
  })
})

describe('the existing buildings', () => {
  it('keep the floor of their areas cell for cell', () => {
    Object.values(BUILDINGS).forEach((building) => {
      const areas = [...Object.values(building.rooms), ...building.corridors]
      const expected = Array.from({ length: building.width * building.height }, (_, i) =>
        areas.some((area) => cellIn(area, i % building.width, Math.floor(i / building.width))),
      )
      expect(building.floor).toEqual(expected)
    })
  })
})
