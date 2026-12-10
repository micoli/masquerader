import { describe, expect, it } from 'vitest'
import { EAST, ornament } from './furnish'
import { RUG_HEIGHT, standOnRugs } from './rugs'

describe('standOnRugs', () => {
  it('raises a prop standing on a rug onto it', () => {
    const [, chair] = standOnRugs([ornament('rug-red', 5, 5), ornament('chair', 6.2, 5.5)])
    expect(chair!.lift).toBe(RUG_HEIGHT)
  })

  it('leaves the rug, props beside it and hung props alone', () => {
    const props = [ornament('rug-red', 5, 5), ornament('chair', 6.6, 5), ornament('painting-portrait', 5, 5, 0, 0.25)]
    expect(standOnRugs(props)).toEqual(props)
  })

  it('follows the turn of the rug', () => {
    const [, chair] = standOnRugs([ornament('rug-red', 5, 5, EAST), ornament('chair', 5, 6.2)])
    expect(chair!.lift).toBe(RUG_HEIGHT)
  })
})
