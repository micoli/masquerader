import { describe, expect, it } from 'vitest'
import { decode, encode } from './codec'

class Counter {
  count = 0
  constructor(readonly tick: () => number) {}

  bump(): number {
    return (this.count += this.tick())
  }
}

const roundTrip = <T>(value: unknown, options: Parameters<typeof encode>[1]): T =>
  decode<T>(JSON.parse(JSON.stringify(encode(value, options))), options)

describe('codec', () => {
  it('keeps maps, sets, infinity and shared references through JSON', () => {
    const point = { x: 1, y: 2 }
    const value = { map: new Map([['a', point]]), set: new Set([1, 2]), again: point, far: Infinity }
    const copy = roundTrip<typeof value>(value, { classes: {} })
    expect(copy.map.get('a')).toEqual(point)
    expect(copy.again).toBe(copy.map.get('a'))
    expect([...copy.set]).toEqual([1, 2])
    expect(copy.far).toBe(Infinity)
  })

  it('revives class instances and wires them again', () => {
    const counter = new Counter(() => 1)
    counter.bump()
    const copy = roundTrip<Counter>(counter, { classes: { Counter }, wiring: { tick: () => 10 } })
    expect(copy).toBeInstanceOf(Counter)
    expect(copy.bump()).toBe(11)
  })

  it('points back at the very objects of a shared root', () => {
    const shared = { vents: [{ x: 1 }, { x: 2 }] }
    const copy = roundTrip<{ vent: object }>({ vent: shared.vents[1] }, { classes: {}, shared })
    expect(copy.vent).toBe(shared.vents[1])
  })

  it('refuses an instance of an unknown class', () => {
    expect(() => encode(new Counter(() => 1), { classes: {} })).toThrow()
  })
})
