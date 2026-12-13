import { describe, expect, it } from 'vitest'
import { nearSpot, nextTo, sameSpot } from '../building/locate'
import { Trail } from './trail'

const hall = { room: 'hall' }
const library = { room: 'library' }
const corridor = { between: ['hall', 'library'] }

describe('trail', () => {
  it('stretches a visit while the player stays in sight', () => {
    const trail = new Trail()
    trail.note('a', hall, 0)
    trail.note('a', hall, 1)
    trail.note('a', library, 2)
    expect(trail.of('a')).toEqual([
      { spot: hall, from: 0, to: 1 },
      { spot: library, from: 2, to: 2 },
    ])
  })

  it('opens a new visit after the player was lost from sight', () => {
    const trail = new Trail()
    trail.note('a', hall, 0)
    trail.note('a', hall, 10)
    expect(trail.of('a')).toHaveLength(2)
  })

  it('keeps the visits overlapping a time window', () => {
    const trail = new Trail()
    trail.note('a', hall, 0)
    trail.note('a', library, 20)
    expect(trail.during('a', 15, 30).map(({ spot }) => spot)).toEqual([library])
  })

  it('forgets everything when cleared', () => {
    const trail = new Trail()
    trail.note('a', hall, 0)
    trail.clear()
    expect(trail.of('a')).toEqual([])
  })

  it('tells a corridor next to a room from a distant room', () => {
    expect(sameSpot(corridor, { between: ['hall', 'library'] })).toBe(true)
    expect(nearSpot(corridor, hall)).toBe(true)
    expect(nearSpot(hall, library)).toBe(false)
    expect(nearSpot(corridor, { room: 'cellar' })).toBe(false)
  })

  it('tells rooms linked by a corridor from rooms further apart', () => {
    const all = [hall, library, { room: 'cellar' }, corridor]
    expect(nextTo(all, hall, library)).toBe(true)
    expect(nextTo(all, hall, { room: 'cellar' })).toBe(false)
  })

  it('drops visits older than the retention', () => {
    const trail = new Trail()
    trail.note('a', hall, 0, 30)
    trail.note('a', library, 20, 30)
    trail.note('a', hall, 40, 30)
    expect(trail.of('a').map(({ spot }) => spot)).toEqual([library, hall])
  })

  it('tells when a room was last seen occupied by someone else', () => {
    const trail = new Trail()
    trail.note('a', hall, 5)
    trail.note('me', hall, 9)
    expect(trail.lastSeenIn('hall', 'me')).toBe(5)
    expect(trail.lastSeenIn('library', 'me')).toBe(-Infinity)
  })
})
