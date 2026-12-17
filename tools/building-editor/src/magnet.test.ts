import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { blankBuilding } from './edits'
import { cellsNear, magnetic, magneticCorner, magneticLine } from './magnet'

const building = {
  rooms: { hall: { x: 2, y: 2, width: 8, height: 6 } },
  corridors: [
    {
      points: [
        [10, 3.5],
        [13, 3.5],
        [13, 5],
        [10, 5],
      ],
    },
  ],
  doors: [{ room: 'hall', from: [10, 3.5], to: [10, 4.5] }],
} as unknown as BuildingJson

describe('magnetic', () => {
  it('goes to the nearest half cell', () => {
    expect(magnetic(building, { x: 5.2, y: 5.4 }, 0.3)).toEqual({ x: 5, y: 5.5 })
  })

  it('sticks to an existing point within reach, exactly', () => {
    expect(magnetic(building, { x: 10.1, y: 4.55 }, 0.3)).toEqual({ x: 10, y: 4.5, exact: true })
    expect(magnetic(building, { x: 2.2, y: 1.9 }, 0.3)).toEqual({ x: 2, y: 2, exact: true })
  })

  it('takes the nearest of two existing points', () => {
    expect(magnetic(building, { x: 10, y: 4.2 }, 1)).toEqual({ x: 10, y: 4.5, exact: true })
  })

  it('ignores existing points out of reach', () => {
    expect(magnetic(building, { x: 6.3, y: 6.8 }, 0.3)).toEqual({ x: 6.5, y: 7 })
  })
})

describe('magneticLine', () => {
  it('aligns on the coordinate of an existing point within reach, whatever the other axis', () => {
    expect(magneticLine(building, 13.1, 'x', 0.3)).toBe(13)
    expect(magneticLine(building, 4.7, 'y', 0.3)).toBe(4.5)
  })

  it('goes to the nearest half cell otherwise', () => {
    expect(magneticLine(building, 6.3, 'x', 0.3)).toBe(6.5)
  })

  it('is not attracted by the coordinates it is told to skip', () => {
    expect(magneticLine(building, 10.1, 'x', 0.3, [10])).toBe(10)
    expect(magneticLine(building, 2.1, 'x', 0.3, [2])).toBe(2)
    expect(magneticLine(building, 13.1, 'x', 0.3, [13])).toBe(13)
  })
})

describe('magnetic alignment', () => {
  it('aligns each axis on the coordinate of an existing point within reach', () => {
    expect(magnetic(building, { x: 11.5, y: 3.6 }, 0.3)).toEqual({ x: 11.5, y: 3.5, aligned: { y: true } })
    expect(magnetic(building, { x: 13.1, y: 6.4 }, 0.3)).toEqual({ x: 13, y: 6.5, aligned: { x: true } })
  })

  it('is not aligned by the coordinates of the point it drags', () => {
    expect(magnetic(building, { x: 13.1, y: 6.4 }, 0.3, { x: 13, y: 2 })).toEqual({ x: 13, y: 6.5 })
  })
})

describe('cellsNear', () => {
  it('starts with the cell under the pointer, then the neighbours within reach', () => {
    expect(cellsNear({ x: 5, y: 5 }, { x: 5.95, y: 5.5 }, 0.1)).toEqual([
      { x: 5, y: 5 },
      { x: 6, y: 5 },
    ])
  })

  it('keeps only the cell under the pointer without reach', () => {
    expect(cellsNear({ x: 5, y: 5 }, { x: 5.95, y: 5.5 }, 0)).toEqual([{ x: 5, y: 5 }])
  })
})

describe('snapping to a point off the half-cell grid', () => {
  const third = {
    rooms: { hall: { x: 2, y: 2, width: 8, height: 6 } },
    corridors: [],
    doors: [{ room: 'hall', from: [10, 3.3], to: [10, 4.3] }],
  } as unknown as BuildingJson

  it('sticks to the end of a door that is off the grid', () => {
    expect(magnetic(third, { x: 10.1, y: 3.4 }, 0.3)).toEqual({ x: 10, y: 3.3, exact: true })
  })
})

describe('magnetic on an oblique side', () => {
  const slanted = {
    rooms: {
      wedge: {
        points: [
          [0, 0],
          [4, 2],
          [0, 4],
        ],
      },
    },
    corridors: [],
    doors: [],
  } as unknown as BuildingJson

  it('lands on the half cell node of the side nearest to the pointer', () => {
    expect(magnetic(slanted, { x: 2.1, y: 1.2 }, 0.3)).toEqual({ x: 2, y: 1, exact: true })
  })

  it('falls back to the half cell grid out of reach of a side', () => {
    expect(magnetic(slanted, { x: 0.6, y: 3.1 }, 0.3)).toEqual({ x: 0.5, y: 3 })
  })
})

describe('magneticCorner', () => {
  it('lands on the node of an oblique side within reach, else nothing', () => {
    const slanted = {
      rooms: {
        wedge: {
          points: [
            [0, 0],
            [4, 2],
            [0, 4],
          ],
        },
      },
      corridors: [],
      doors: [],
    } as unknown as BuildingJson
    expect(magneticCorner(slanted, { x: 2.1, y: 1.1 }, 0.3)).toEqual({ x: 2, y: 1, exact: true })
    expect(magneticCorner(slanted, { x: 6, y: 6 }, 0.3)).toBeUndefined()
  })
})

describe('magnetic along a gentle oblique side', () => {
  const gentle = {
    rooms: {
      strip: {
        points: [
          [0, 0],
          [6, 2],
          [6, 5],
          [0, 5],
        ],
      },
    },
    corridors: [],
    doors: [],
  } as unknown as BuildingJson

  it('projects onto the side when no node of it is within reach', () => {
    expect(magnetic(gentle, { x: 2.2, y: 0.75 }, 0.3)).toEqual({ x: 2.21, y: 0.74, exact: true })
  })

  it('does not slide when the pointer is out of reach of the side', () => {
    expect(magnetic(gentle, { x: 2.2, y: 1.6 }, 0.3)).toEqual({ x: 2, y: 1.5 })
  })
})

describe('magnetic with halfOnly', () => {
  const b = {
    ...blankBuilding('test'),
    rooms: {
      a: {
        points: [
          [1, 1],
          [8, 4],
          [1, 4],
        ] as [number, number][],
      },
    },
    corridors: [],
    doors: [],
  }

  it('leaves an oblique side rather than the half cell grid', () => {
    const pointer = { x: 3.1, y: 1.9 }
    expect(magnetic(b, pointer, 0.4).x % 0.5).not.toBe(0)
    expect(magnetic(b, pointer, 0.4, undefined, true)).toMatchObject({ x: 3, y: 2 })
  })
})
