import { describe, expect, it } from 'vitest'
import { blankBuilding, move, remove, renameRoom, turnPlace } from './edits'
import { click, type ToolOptions } from './tools'

const options = { tool: 'camera', turn: 0 } as ToolOptions

// The blank hall spans x 8 to 20 and y 6 to 14.
const hang = (json = blankBuilding('test'), x = 12, y = 6) => click(json, options, { x, y }, null, { x, y }).json

describe('camera edits', () => {
  it('hangs on a wall, aimed into the room, with the next free index', () => {
    const json = hang(hang(), 8, 10)
    expect(json.cameras).toEqual([
      { room: 'hall', at: [12, 6], turn: 0, sweep: 60, index: 1 },
      { room: 'hall', at: [8, 10], turn: 6, sweep: 60, index: 2 },
    ])
  })

  it('stays on a wall when moved, and turns by a quarter', () => {
    const json = move(hang(), { type: 'camera', index: 0 }, 2, 1)
    expect(json.cameras![0]!.at).toEqual([14, 6])
    expect(turnPlace(json, { type: 'camera', index: 0 }).cameras![0]!.turn).toBe(6)
  })

  it('follows its room when renamed or moved, and goes with it', () => {
    const json = hang()
    expect(renameRoom(json, 'hall', 'foyer').cameras![0]!.room).toBe('foyer')
    expect(move(json, { type: 'room', name: 'hall' }, 1, 1).cameras![0]!.at).toEqual([13, 7])
    expect(remove(json, { type: 'room', name: 'hall' }).cameras).toEqual([])
    expect(remove(json, { type: 'camera', index: 0 }).cameras).toEqual([])
  })

  it('places a screen used from the cell in front', () => {
    const json = click(blankBuilding('test'), { ...options, tool: 'screen' }, { x: 10, y: 7 }, null).json
    expect(json.screens).toEqual([{ x: 10, y: 7 }])
  })
})
