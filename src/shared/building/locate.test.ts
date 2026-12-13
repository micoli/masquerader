import { describe, expect, it } from 'vitest'
import { BUILDINGS } from './building'
import { locate } from './locate'

describe('locate', () => {
  const manor = BUILDINGS.manor!

  it('names the room around a point', () => {
    expect(locate(manor, { x: 5, y: 4 })).toEqual({ room: 'library' })
  })

  it('names the rooms on both ends of a corridor', () => {
    expect(locate(manor, { x: 11, y: 5 })).toEqual({ between: ['library', 'gallery'] })
    expect(locate(manor, { x: 5, y: 9 })).toEqual({ between: ['library', 'kitchen'] })
  })

  it('finds nothing inside a wall', () => {
    expect(locate(manor, { x: 11.5, y: 9 })).toBeNull()
  })

  it('links every corridor of every building but the maze to at least two rooms', () => {
    Object.values(BUILDINGS)
      .filter(({ id }) => id !== 'garden')
      .forEach((building) =>
        building.corridors.forEach((corridor) => {
          const place = locate(building, { x: corridor.x + 0.5, y: corridor.y + 0.5 })
          expect(place && 'between' in place && place.between.length).toBeGreaterThanOrEqual(2)
        }),
      )
  })
})
