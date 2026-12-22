import { describe, expect, it } from 'vitest'
import { FIXTURE } from './building.fixture'
import { type Camera, films } from './cameras'
import { shutBy } from './doors'
import { EAST } from './furnish'

const camera: Camera = { room: 'library', x: 3, y: 5, turn: EAST, sweep: 0, index: 1 }

describe('films', () => {
  it('sees what is ahead within its field of view and range', () => {
    expect(films(FIXTURE, camera, { x: 6, y: 5 })).toBe(true)
    expect(films(FIXTURE, camera, { x: 6, y: 7.5 })).toBe(false)
    expect(films(FIXTURE, camera, { x: 2.5, y: 5 })).toBe(false)
    expect(films(FIXTURE, camera, { x: 9.5, y: 5 })).toBe(false)
  })

  it('sees through an open door but not a shut one', () => {
    const near = { ...camera, x: 8 }
    const corridor = { x: 11, y: 5 }
    expect(films(FIXTURE, near, corridor)).toBe(true)
    expect(films(FIXTURE, near, corridor, undefined, shutBy('library', FIXTURE))).toBe(false)
  })
})
