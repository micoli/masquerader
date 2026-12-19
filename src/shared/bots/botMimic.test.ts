import { describe, expect, it } from 'vitest'
import { BUILDINGS } from '../building/building'
import { middleOf } from '../building/geometry'
import type { Player } from '../core/player'
import { World } from '../core/world'
import type { Monster } from '../monsters/monsters'

const horror = Object.values(BUILDINGS).find((building) => building.universe === 'horror')!

describe('a bot facing a mimic', () => {
  it('takes it for the player it copies, so that it places that player in the wrong room', () => {
    const world = new World(() => 0.5)
    world.add('human', 'human')
    world.add('guest', 'guest')
    for (let i = 0; i < 2; i++) world.addBot()
    world.act('human', { kind: 'proposeBuilding', id: horror.id })
    world.act('guest', { kind: 'voteBuilding', agree: true })
    world.step(1 / 30)
    world.forcedRoles.set('human', 'crewmate')
    world.start()
    const inside = world as unknown as { players: Map<string, Player>; monsters: Monster[] }
    // The bot stands in the nave, the player it will wrongly see stands in the narthex.
    const nave = middleOf(horror.rooms.nave!)
    const narthex = middleOf(horror.rooms.narthex!)
    inside.players.forEach((player) => Object.assign(player, { x: narthex.x, y: narthex.y, input: { x: 0, y: 0 } }))
    const bot = inside.players.get('bot-1')!
    Object.assign(bot, { x: nave.x - 3, y: nave.y })
    bot.brain!.steer = () => ({ x: 0, y: 0 })
    inside.monsters.push({ id: 'mimic-0', kind: 'mimic', x: nave.x + 1, y: nave.y, angle: 0, moving: false, as: 'human', life: 25 })
    world.step(0.1)
    expect(inside.monsters.some(({ kind }) => kind === 'mimic')).toBe(true)
    const trail = bot.brain!.trail.of('human')
    expect(trail.map(({ spot }) => spot)).toEqual([{ room: 'nave' }])
  })
})
