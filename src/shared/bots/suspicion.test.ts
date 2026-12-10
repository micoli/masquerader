import { describe, expect, it } from 'vitest'
import { Suspicion } from './suspicion'

const anyone = () => true

describe('suspicion', () => {
  it('keeps the heaviest clue found about a player', () => {
    const suspicion = new Suspicion()
    suspicion.witness('a', 'sawKill')
    suspicion.witness('a', 'nearBody')
    expect(suspicion.strongest(anyone)).toEqual(['a', { remark: 'sawKill' }])
  })

  it('suspects nobody below the threshold or on a tie', () => {
    const suspicion = new Suspicion()
    suspicion.hear('a', 1)
    expect(suspicion.prime(anyone)).toBeNull()
    suspicion.hear('a', 2)
    suspicion.hear('b', 3)
    expect(suspicion.prime(anyone)).toBeNull()
    suspicion.hear('b', 1)
    expect(suspicion.prime(anyone)).toBe('b')
  })

  it('adds up rumours and its own clues', () => {
    const suspicion = new Suspicion()
    suspicion.witness('a', 'nearBody')
    suspicion.hear('a', 1)
    expect(suspicion.prime(anyone)).toBe('a')
  })

  it('remembers crimes and caught lies after a meeting', () => {
    const suspicion = new Suspicion()
    suspicion.witness('a', 'sawVent')
    suspicion.witness('b', 'contradiction', { room: 'hall' })
    suspicion.witness('c', 'nearBody')
    suspicion.hear('d', 3)
    suspicion.adjourn(true)
    expect(['a', 'b', 'c', 'd'].map((id) => suspicion.of(id))).toEqual([8, 2, 0, 0])
  })

  it('may forget caught lies after a meeting', () => {
    const suspicion = new Suspicion()
    suspicion.witness('b', 'contradiction', { room: 'hall' })
    suspicion.adjourn(false)
    expect(suspicion.of('b')).toBe(0)
  })
})
