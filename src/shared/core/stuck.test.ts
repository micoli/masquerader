import { describe, expect, it } from 'vitest'
import { collides } from '../space/movement'
import type { Player } from './player'
import { World } from './world'

const inside = (world: World) => world as unknown as { players: Map<string, Player>; current: World['current'] }

describe('a restored game', () => {
  it('takes players out of the furniture now standing where they were', () => {
    const world = new World(() => 0.5)
    world.add('ann', 'ann')
    const { players, current } = inside(world)
    const prop = current.props.find(({ cells }) => cells.length)!.cells[0]!
    Object.assign(players.get('ann')!, { x: prop.x + 0.5, y: prop.y + 0.5 })
    const ann = inside(World.restore(world.save())).players.get('ann')!
    expect(collides(current, ann.x, ann.y)).toBe(false)
  })
})
