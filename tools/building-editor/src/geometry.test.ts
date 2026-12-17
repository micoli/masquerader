import { describe, expect, it } from 'vitest'
import { fixtureFootprint, sizeOf } from './geometry'

describe('fixtures of stations', () => {
  it('swaps the size of a model turned sideways', () => {
    expect(sizeOf('dining-table')).toEqual([2, 1])
    expect(sizeOf('dining-table', 6)).toEqual([1, 2])
  })

  it('centres a piano on the centre of its prop cell', () => {
    const prop = { x: 10.5, y: 10.5 }
    expect(fixtureFootprint('piano', prop, 0)).toEqual({ x: 9.5, y: 9.5, width: 2, height: 2 })
    expect(fixtureFootprint('dining-table', prop, 6)).toEqual({ x: 10, y: 9.5, width: 1, height: 2 })
  })

  it('stays on its own cell for a one cell model', () => {
    expect(fixtureFootprint('safe', { x: 4.5, y: 4.5 }, 12)).toEqual({ x: 4, y: 4, width: 1, height: 1 })
  })
})
