import { describe, expect, it } from 'vitest'
import { DEFAULT_BUILDING } from '../building/building'
import { VOICE_FULL_RANGE, VOICE_RANGE } from '../core/config'
import { canSee } from '../space/visibility'
import { hearing, type Voice, volume } from './voice'

const voice = (id: string, offset = 0, changes: Partial<Voice> = {}): Voice => ({
  id,
  x: DEFAULT_BUILDING.spawn.x + offset,
  y: DEFAULT_BUILDING.spawn.y,
  ghost: false,
  vented: false,
  ...changes,
})

// A point within voice range of the spawn, hidden from it by a wall.
const behindWall = (): Voice => {
  const origin = DEFAULT_BUILDING.spawn
  for (let dx = -VOICE_RANGE + 1; dx < VOICE_RANGE; dx++) {
    for (let dy = -VOICE_RANGE + 1; dy < VOICE_RANGE; dy++) {
      const point = { x: origin.x + dx + 0.5, y: origin.y + dy + 0.5 }
      if (Math.hypot(dx, dy) < VOICE_RANGE - 1 && !canSee(DEFAULT_BUILDING, origin, point, VOICE_RANGE))
        return { id: 'b', ...point, ghost: false, vented: false }
    }
  }
  throw new Error('no wall near the spawn')
}

describe('voice', () => {
  it('lets everyone talk freely in the lobby and after the round', () => {
    expect(volume(DEFAULT_BUILDING, 'lobby', voice('a'), voice('b', 50))).toBe(1)
    expect(volume(DEFAULT_BUILDING, 'ended', voice('a', 0, { ghost: true }), voice('b'))).toBe(1)
  })

  it('fades the living with distance during a round', () => {
    expect(volume(DEFAULT_BUILDING, 'playing', voice('a'), voice('b', VOICE_FULL_RANGE))).toBe(1)
    const far = volume(DEFAULT_BUILDING, 'playing', voice('a'), voice('b', (VOICE_FULL_RANGE + VOICE_RANGE) / 2))
    expect(far).toBeGreaterThan(0)
    expect(far).toBeLessThan(1)
    expect(volume(DEFAULT_BUILDING, 'playing', voice('a'), voice('b', VOICE_RANGE + 1))).toBe(0)
  })

  it('stops voices at walls', () => {
    expect(volume(DEFAULT_BUILDING, 'playing', voice('a'), behindWall())).toBe(0)
  })

  it('keeps ghosts among ghosts, who still hear the living nearby', () => {
    const ghost = voice('g', 1, { ghost: true })
    expect(volume(DEFAULT_BUILDING, 'playing', ghost, voice('b'))).toBe(0)
    expect(volume(DEFAULT_BUILDING, 'meeting', ghost, voice('b'))).toBe(0)
    expect(volume(DEFAULT_BUILDING, 'playing', ghost, voice('h', 50, { ghost: true }))).toBe(1)
    expect(volume(DEFAULT_BUILDING, 'playing', voice('a'), ghost)).toBe(1)
  })

  it('silences an impostor hiding in a passage', () => {
    expect(volume(DEFAULT_BUILDING, 'playing', voice('a', 0, { vented: true }), voice('b', 1))).toBe(0)
  })

  it('lets every living player be heard in a meeting', () => {
    expect(volume(DEFAULT_BUILDING, 'meeting', voice('a'), voice('b', 50))).toBe(1)
    expect(volume(DEFAULT_BUILDING, 'meeting', voice('a'), voice('g', 50, { ghost: true }))).toBe(1)
  })

  it('lists for each listener the voices they hear', () => {
    const heard = hearing(DEFAULT_BUILDING, 'playing', [voice('a'), voice('b', 1), voice('c', 50)])
    expect([...heard.get('a')!.keys()]).toEqual(['b'])
    expect(heard.get('c')!.size).toBe(0)
  })
})
