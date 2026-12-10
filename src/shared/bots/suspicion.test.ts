import { describe, expect, it } from 'vitest'
import { Suspicion } from './suspicion'

const anyone = () => true

describe('suspicion', () => {
  it('keeps the heaviest clue found about a player', () => {
    const suspicion = new Suspicion()
    suspicion.witness('a', 'sawKill')
    suspicion.witness('a', 'nearBody')
    expect(suspicion.found(anyone)).toEqual([['a', { remark: 'sawKill' }]])
  })

  it('suspects nobody below the threshold or on a tie', () => {
    const suspicion = new Suspicion()
    suspicion.hear('z', 'a', 1)
    expect(suspicion.prime(anyone)).toBeNull()
    suspicion.hear('z', 'a', 2)
    suspicion.hear('z', 'b', 3)
    expect(suspicion.prime(anyone)).toBeNull()
    suspicion.hear('z', 'b', 1)
    expect(suspicion.prime(anyone)).toBe('b')
  })

  it('adds up rumours and its own clues', () => {
    const suspicion = new Suspicion()
    suspicion.witness('a', 'nearBody')
    suspicion.hear('z', 'a', 1)
    expect(suspicion.prime(anyone)).toBe('a')
  })

  it('ignores, when sceptical, what a player it caught lying claims', () => {
    const suspicion = new Suspicion()
    suspicion.hear('liar', 'a', 3)
    suspicion.witness('liar', 'contradiction', { room: 'hall' })
    expect(suspicion.prime(anyone)).toBe('liar')
    expect(suspicion.of('a')).toBe(3)
    expect(suspicion.of('a', true)).toBe(0)
  })

  it('ignores, when sceptical, what a player others caught lying claims', () => {
    const suspicion = new Suspicion()
    suspicion.hear('liar', 'a', 3)
    suspicion.hear('b', 'liar', 2)
    suspicion.hear('a', 'liar', 1)
    expect(suspicion.of('a', true)).toBe(0)
  })

  it('sees, when sceptical, two players blaming each other as word against word', () => {
    const suspicion = new Suspicion()
    suspicion.hear('a', 'b', 3)
    suspicion.hear('b', 'a', 1)
    expect(suspicion.prime(anyone)).toBe('b')
    expect(suspicion.prime(anyone, true)).toBeNull()
  })

  it('remembers crimes and caught lies after a meeting', () => {
    const suspicion = new Suspicion()
    suspicion.witness('a', 'sawVent')
    suspicion.witness('b', 'contradiction', { room: 'hall' })
    suspicion.witness('c', 'nearBody')
    suspicion.hear('z', 'd', 3)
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
