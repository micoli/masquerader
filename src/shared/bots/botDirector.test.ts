import { describe, expect, it } from 'vitest'
import { OPENING_KILL_COOLDOWN } from '../core/config'
import type { Player } from '../core/player'
import { vents } from '../rules/vents'
import { World } from '../core/world'

const seeded = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647

const run = (world: World, seconds: number, until: () => boolean = () => false) => {
  for (let i = 0; i < Math.ceil(seconds * 30) && !until(); i++) world.step(1 / 30)
}

// "human" is a still player whose role is forced; the others are bots.
const startRound = (role: 'impostor' | 'crewmate', seed = 7) => {
  const world = new World(seeded(seed))
  world.add('human', 'human')
  for (let i = 0; i < 4; i++) world.addBot()
  world.forcedRoles.set('human', role)
  if (role === 'crewmate') world.forcedRoles.set('bot-1', 'impostor')
  world.configure({ discussionSeconds: 15, votingSeconds: 30 })
  world.start()
  const players = (world as unknown as { players: Map<string, Player> }).players
  const put = (id: string, x: number, y: number) => Object.assign(players.get(id)!, { x, y })
  return { world, players, put }
}

// Parks every bystander in a far room, without a brain.
const isolate = (players: Map<string, Player>, ids: string[]) =>
  players.forEach((player) => {
    if (ids.includes(player.id)) return
    Object.assign(player, { x: 33, y: 25, brain: null, input: { x: 0, y: 0 } })
  })

describe('bots', () => {
  it('hunts a lone crewmate, then escapes through a passage', () => {
    const { world, players, put } = startRound('crewmate')
    isolate(players, ['bot-1', 'human'])
    run(world, OPENING_KILL_COOLDOWN + 1)
    const [vent] = vents()
    put('bot-1', vent.x - 3, vent.y - 2)
    put('human', vent.x - 4, vent.y - 4)
    run(world, 5, () => !players.get('human')!.alive)
    expect(players.get('human')!.alive).toBe(false)
    run(world, 5, () => !!players.get('bot-1')!.vent)
    expect(players.get('bot-1')!.vent).not.toBeNull()
    run(world, 10, () => !players.get('bot-1')!.vent)
    expect(players.get('bot-1')!.vent).toBeNull()
  })

  it('reports what it saw and gets the others to follow', () => {
    const { world, players, put } = startRound('impostor')
    run(world, OPENING_KILL_COOLDOWN + 1)
    ;[...players.keys()].forEach((id, i) => put(id, 17 + i, 15))
    world.act('human', { kind: 'kill' })
    run(world, 1, () => world.phase === 'meeting')
    expect(world.phase).toBe('meeting')
    run(world, 60, () => world.phase !== 'meeting')
    expect(world.snapshotFor('human').winner).toBe('crewmate')
  })

  it('plays whole rounds, whatever the draw', () => {
    for (let seed = 1; seed <= 5; seed++) {
      const world = new World(seeded(seed))
      for (let i = 0; i < 8; i++) world.addBot()
      world.configure({ impostors: 2, killCooldown: 20 })
      world.start()
      run(world, 900, () => world.phase === 'ended')
      expect(world.phase).toBe('ended')
    }
  })
})
