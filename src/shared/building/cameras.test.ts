import { describe, expect, it } from 'vitest'
import { FIXTURE } from './building.fixture'
import { type Camera, films, headingOf, SWEEP_SECONDS } from './cameras'
import { shutBy } from './doors'
import { EAST } from './furnish'

const camera: Camera = { room: 'library', x: 3, y: 5, turn: EAST, sweep: 0, index: 1 }

describe('films', () => {
  it('sees what is ahead within its field of view and range', () => {
    expect(films(FIXTURE, camera, 0, { x: 6, y: 5 })).toBe(true)
    expect(films(FIXTURE, camera, 0, { x: 6, y: 7.5 })).toBe(false)
    expect(films(FIXTURE, camera, 0, { x: 2.5, y: 5 })).toBe(false)
    expect(films(FIXTURE, camera, 0, { x: 9.5, y: 5 })).toBe(false)
  })

  it('sees through an open door but not a shut one', () => {
    const near = { ...camera, x: 8 }
    const corridor = { x: 11, y: 5 }
    expect(films(FIXTURE, near, 0, corridor)).toBe(true)
    expect(films(FIXTURE, near, 0, corridor, undefined, shutBy('library', FIXTURE))).toBe(false)
  })
})

describe('headingOf', () => {
  const sweeping = { ...camera, sweep: 90 }

  it('swings to each side of its direction and back in a period', () => {
    const at = (share: number) => headingOf(sweeping, share * SWEEP_SECONDS) - headingOf(camera, 0)
    expect(at(0)).toBeCloseTo(0)
    expect(at(0.25)).toBeCloseTo(Math.PI / 2)
    expect(at(0.5)).toBeCloseTo(0)
    expect(at(0.75)).toBeCloseTo(-Math.PI / 2)
    expect(headingOf(camera, 3)).toBe(headingOf(camera, 0))
  })

  it('brings a point in and out of the picture', () => {
    const aside = { x: 3, y: 7 }
    expect(films(FIXTURE, sweeping, 0, aside)).toBe(false)
    expect(films(FIXTURE, sweeping, (SWEEP_SECONDS * 3) / 4, aside)).toBe(true)
  })
})
