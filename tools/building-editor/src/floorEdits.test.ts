import { describe, expect, it } from 'vitest'
import { blankBuilding, move, retextured, type Selection, withShape } from './edits'

const hall: Selection = { type: 'room', name: 'hall' }
const textured = retextured(blankBuilding('test'), hall, { floor: 'grass', walls: 'brick' })

describe('room skins', () => {
  it('survive a move and a reshape', () => {
    const points: [number, number][] = [
      [8, 6],
      [20, 6],
      [20, 14],
    ]
    const reshaped = withShape(textured, hall, { points })
    expect(move(reshaped, hall, 1, 0).rooms.hall).toMatchObject({ floor: 'grass', walls: 'brick' })
  })

  it('can be removed one at a time', () => {
    const room = retextured(textured, hall, { floor: undefined }).rooms.hall
    expect(room).not.toHaveProperty('floor')
    expect(room).toHaveProperty('walls', 'brick')
  })
})
