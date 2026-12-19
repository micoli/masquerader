import { describe, expect, it } from 'vitest'
import { BUILDINGS } from '../building/building'
import { middleOf } from '../building/geometry'
import { distance, type Player } from '../core/player'
import { World } from '../core/world'
import type { Monster } from '../monsters/monsters'
import { stationOf } from '../rules/tasks'

const horror = Object.values(BUILDINGS).find((building) => building.universe === 'horror')!

const start = () => {
  const world = new World(() => 0.5)
  world.add('human', 'human')
  world.add('guest', 'guest')
  for (let i = 0; i < 3; i++) world.addBot()
  world.act('human', { kind: 'proposeBuilding', id: horror.id })
  world.act('guest', { kind: 'voteBuilding', agree: true })
  world.step(1 / 30)
  world.forcedRoles.set('human', 'crewmate')
  world.forcedRoles.set('guest', 'impostor')
  world.start()
  const inside = world as unknown as { players: Map<string, Player>; monsters: Monster[] }
  inside.monsters.length = 0
  // Everyone but the bot under test stands still and far away.
  const far = middleOf(horror.rooms.narthex!)
  inside.players.forEach((player) => {
    if (player.id === 'bot-1') return
    Object.assign(player, { x: far.x, y: far.y, brain: null, input: { x: 0, y: 0 } })
  })
  return { world, inside, bot: inside.players.get('bot-1')!, far }
}

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 30; i++) world.step(1 / 30)
}

describe('a bot facing the horror', () => {
  it('runs away from a prowler that comes close', () => {
    const { world, inside, bot } = start()
    const nave = middleOf(horror.rooms.nave!)
    Object.assign(bot, { x: nave.x, y: nave.y })
    inside.monsters.push({ id: 'prowler-0', kind: 'prowler', x: nave.x + 2, y: nave.y, angle: 0, moving: false })
    const before = distance(bot, inside.monsters[0]!)
    // The prowler is kept where it is to measure the flight alone.
    for (let i = 0; i < 90; i++) {
      Object.assign(inside.monsters[0]!, { x: nave.x + 2, y: nave.y })
      world.step(1 / 30)
    }
    expect(distance(bot, inside.monsters[0]!)).toBeGreaterThan(before)
  })

  it('keeps running past the first steps instead of turning back to the prowler', () => {
    const { world, inside, bot } = start()
    const nave = middleOf(horror.rooms.nave!)
    Object.assign(bot, { x: nave.x, y: nave.y })
    inside.monsters.push({ id: 'prowler-0', kind: 'prowler', x: nave.x + 2, y: nave.y, angle: 0, moving: false })
    let closest = Infinity
    for (let i = 0; i < 150; i++) {
      Object.assign(inside.monsters[0]!, { x: nave.x + 2, y: nave.y })
      world.step(1 / 30)
      if (i > 30) closest = Math.min(closest, distance(bot, inside.monsters[0]!))
    }
    expect(closest).toBeGreaterThan(2.5)
  })

  it('waits for a prowler that stands on the way to its task instead of walking into it', () => {
    const { world, inside, bot } = start()
    const station = stationOf(bot.tasks[0]!)!
    const nave = middleOf(horror.rooms.nave!)
    Object.assign(bot, { x: nave.x, y: nave.y })
    const post = { x: (nave.x + station.x) / 2, y: (nave.y + station.y) / 2 }
    inside.monsters.push({ id: 'prowler-0', kind: 'prowler', x: post.x, y: post.y, angle: 0, moving: false })
    let closest = Infinity
    for (let i = 0; i < 40 * 30; i++) {
      Object.assign(inside.monsters[0]!, post)
      world.step(1 / 30)
      closest = Math.min(closest, distance(bot, inside.monsters[0]!))
    }
    expect(closest).toBeGreaterThan(3.2)
  })

  it('goes to an elder sign once the symptoms show, and uses it', () => {
    const { world, bot } = start()
    const sign = horror.elderSigns[0]!
    Object.assign(bot, { x: sign.x + 2.5, y: sign.y + 2, infected: 70 })
    run(world, 30)
    expect(bot.infected).toBeNull()
  })

  it('takes a glowing player for a suspect', () => {
    const { world, inside, bot } = start()
    const sick = inside.players.get('human')!
    Object.assign(bot, { x: sick.x - 1, y: sick.y })
    sick.infected = 70
    bot.brain!.steer = () => ({ x: 0, y: 0 })
    world.step(0.1)
    const clues = bot.brain!.suspicion.found(() => true)
    expect(clues.map(([id, clue]) => [id, clue.remark])).toContainEqual(['human', 'looksSick'])
  })
})
