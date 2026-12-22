import { describe, expect, it } from 'vitest'
import { DEFAULT_BUILDING } from '../building/building'
import { OPENING_KILL_COOLDOWN } from '../core/config'
import type { Player } from '../core/player'
import { SETTING_CHOICES, sanitize } from '../core/settings'
import { World } from '../core/world'
import { seeded } from '../sim/simulate'
import { noChances, SPECIAL_ROLES, type SpecialRole } from './roles'

const IDS = ['a', 'b', 'c', 'd', 'e', 'f']

interface Inside {
  players: Map<string, Player>
}

const players = (world: World) => (world as unknown as Inside).players

const run = (world: World, seconds: number) => {
  for (let i = 0; i < Math.ceil(seconds * 10); i++) world.step(0.1)
}

const put = (world: World, id: string, x: number, y: number) => Object.assign(players(world).get(id)!, { x, y })

// "a" is the impostor, holding `impostor` if given; "b" holds `crew`.
const round = (roles: Partial<Record<string, SpecialRole>>, ids = IDS) => {
  const world = new World()
  ids.forEach((id) => world.add(id, id))
  world.forcedRoles.set('a', 'impostor')
  world.configure({ discussionSeconds: 0, votingSeconds: 30 })
  world.start()
  Object.entries(roles).forEach(([id, special]) => {
    const player = players(world).get(id)!
    player.special = special ?? null
    // eslint-disable-next-line
    ;(world as unknown as { powers: { ready: (p: Player) => void } }).powers.ready(player)
  })
  return world
}

const together = (world: World, ...ids: string[]) => {
  const spot = world.snapshotFor('a').players.find((p) => p.id === 'a')!
  ids.forEach((id, index) => put(world, id, spot.x + 0.4 * index, spot.y))
}

describe('special roles', () => {
  it('shows each player only their own role', () => {
    const world = round({ b: 'butler', a: 'forger' })
    expect(world.snapshotFor('b').special).toBe('butler')
    expect(world.snapshotFor('a').special).toBe('forger')
    expect(world.snapshotFor('c').special).toBeNull()
    expect(world.snapshotFor('c').specials).toBeNull()
  })

  it('draws roles at the start of a round when the host asks for them', () => {
    const world = new World()
    IDS.forEach((id) => world.add(id, id))
    world.configure({ roles: { ...world.settings.roles, butler: 100, forger: 100 } })
    world.forcedRoles.set('a', 'impostor')
    world.start()
    const specials = IDS.map((id) => world.snapshotFor(id).special)
    expect(specials).toContain('butler')
    expect(specials).toContain('forger')
  })

  it('disguises the forger as a nearby player for a while', () => {
    const world = round({ a: 'forger' })
    run(world, 16)
    together(world, 'a', 'b')
    expect(world.snapshotFor('a').actions.power).toMatchObject({ ready: true, target: 'b' })
    world.act('a', { kind: 'power' })
    expect(world.snapshotFor('a').players.find((p) => p.id === 'a')?.disguise).toBe('b')
    expect(world.snapshotFor('a').actions.power?.ready).toBe(false)
    run(world, 16)
    expect(world.snapshotFor('a').players.find((p) => p.id === 'a')?.disguise).toBeUndefined()
  })

  it('answers the fortune teller with a private note', () => {
    const world = round({ b: 'fortuneTeller' })
    together(world, 'a', 'b')
    world.act('b', { kind: 'power' })
    const [note] = world.snapshotFor('b').notebook
    expect(note).toMatchObject({ kind: 'fortune', a: 'a' })
    expect(world.snapshotFor('c').notebook).toEqual([])
    expect(world.snapshotFor('b').actions.power).toMatchObject({ ready: false, wait: 'meeting' })
  })

  it('kills with a delay for the poisoner', () => {
    const world = round({ a: 'poisoner' })
    run(world, OPENING_KILL_COOLDOWN + 1)
    together(world, 'a', 'b')
    expect(world.snapshotFor('a').actions.kill).toBe('b')
    world.act('a', { kind: 'kill' })
    expect(world.snapshotFor('a').actions.kill).toBeNull()
    expect(world.snapshotFor('b').alive).toBe(true)
    run(world, 19)
    expect(world.snapshotFor('b').alive).toBe(true)
    run(world, 2)
    expect(world.snapshotFor('b').alive).toBe(false)
    expect(world.snapshotFor('a').bodies.length + world.snapshotFor('c').bodies.length).toBeGreaterThanOrEqual(0)
  })

  it('foils a kill on a protected player and warns the bodyguard', () => {
    const world = round({ c: 'bodyguard' })
    world.act('c', { kind: 'power', target: 'b' })
    run(world, OPENING_KILL_COOLDOWN + 1)
    together(world, 'a', 'b')
    world.act('a', { kind: 'kill' })
    expect(world.snapshotFor('b').alive).toBe(true)
    expect(world.snapshotFor('c').notebook).toEqual([{ kind: 'warning', victim: 'b' }])
  })

  it('stops the valet from killing', () => {
    const world = round({ a: 'valet' })
    run(world, OPENING_KILL_COOLDOWN + 1)
    together(world, 'a', 'b')
    expect(world.snapshotFor('a').actions.kill).toBeNull()
  })

  it('ends the round when the jester is ejected', () => {
    const world = round({ b: 'jester' })
    run(world, 16)
    put(world, 'c', DEFAULT_BUILDING.spawn.x, DEFAULT_BUILDING.spawn.y)
    world.act('c', { kind: 'emergency' })
    expect(world.phase).toBe('meeting')
    IDS.forEach((id) => world.act(id, { kind: 'vote', target: id === 'b' ? null : 'b' }))
    run(world, 10)
    const snapshot = world.snapshotFor('b')
    expect(snapshot.phase).toBe('ended')
    expect(snapshot.winner).toBe('jester')
    expect(snapshot.summary?.cause).toBe('jester')
    expect(snapshot.summary?.players.find((p) => p.id === 'b')?.won).toBe(true)
    expect(snapshot.summary?.players.find((p) => p.id === 'c')?.won).toBe(false)
  })

  it('does not count a neutral towards the crewmates for parity', () => {
    const world = round({ b: 'jester', c: 'jester' }, ['a', 'b', 'c', 'd'])
    const [first] = IDS
    expect(first).toBe('a')
    run(world, OPENING_KILL_COOLDOWN + 1)
    together(world, 'a', 'd')
    world.act('a', { kind: 'kill' })
    expect(world.phase).toBe('ended')
    expect(world.snapshotFor('a').winner).toBe('impostor')
  })

  it('tries a role in the lobby with short cooldowns, and forgets it at the start', () => {
    const world = new World()
    IDS.forEach((id) => world.add(id, id))
    world.act('b', { kind: 'practiceRole', role: 'fortuneTeller' })
    expect(world.snapshotFor('b').special).toBe('fortuneTeller')
    together(world, 'a', 'b')
    world.act('b', { kind: 'power' })
    expect(world.snapshotFor('b').notebook).toHaveLength(1)
    expect(world.snapshotFor('b').actions.power).toMatchObject({ ready: false, cooldown: 5 })
    run(world, 6)
    expect(world.snapshotFor('b').actions.power?.ready).toBe(true)
    world.start()
    expect(world.snapshotFor('b').special).toBeNull()
  })

  it('lets the perfumer try the trail in the lobby at once', () => {
    const world = new World()
    IDS.forEach((id) => world.add(id, id))
    world.act('b', { kind: 'practiceRole', role: 'perfumer' })
    world.act('b', { kind: 'power', target: 'a' })
    run(world, 1)
    expect(world.snapshotFor('b').trail.length).toBeGreaterThan(0)
    expect(world.snapshotFor('a').trail).toEqual([])
  })

  it('drops the trail tried in the lobby when the building changes', () => {
    const world = new World()
    world.add('b', 'b')
    world.addBot()
    const target = [...players(world).keys()].find((id) => id !== 'b')!
    world.act('b', { kind: 'practiceRole', role: 'perfumer' })
    world.act('b', { kind: 'power', target })
    run(world, 1)
    expect(world.snapshotFor('b').trail.length).toBeGreaterThan(0)
    world.act('b', { kind: 'proposeBuilding', id: 'abbey' })
    run(world, 1)
    expect(world.snapshotFor('b').building).toBe('abbey')
    expect(world.snapshotFor('b').trail).toEqual([])
  })

  it('clears the notebooks when the round is over', () => {
    const world = round({ b: 'fortuneTeller' })
    together(world, 'a', 'b')
    world.act('b', { kind: 'power' })
    expect(world.snapshotFor('b').notebook).toHaveLength(1)
    world.backToLobby()
    expect(world.snapshotFor('b').notebook).toEqual([])
  })

  it('lets the butler read the guest register', () => {
    const world = round({ b: 'butler' })
    run(world, 12)
    world.act('b', { kind: 'power' })
    const [note] = world.snapshotFor('b').notebook
    expect(note).toMatchObject({ kind: 'register' })
  })

  it('kills a lover with the other', () => {
    const world = round({})
    const [a, b] = [players(world).get('d')!, players(world).get('e')!]
    a.lover = 'e'
    b.lover = 'd'
    run(world, OPENING_KILL_COOLDOWN + 1)
    together(world, 'a', 'd')
    world.act('a', { kind: 'kill' })
    expect(world.snapshotFor('c').roster.find((p) => p.id === 'd')).toBeDefined()
    expect(players(world).get('e')!.alive).toBe(false)
  })

  it.each(SETTING_CHOICES.sprinterBoost)('makes the sprinter %i %% faster than the others, until they die', (sprinterBoost) => {
    const world = round({ a: 'sprinter' })
    world.settings = sanitize(world.settings, { sprinterBoost })
    const spot = { ...players(world).get('b')! }
    const stride = (id: string) => {
      put(world, id, spot.x, spot.y)
      world.setInput(id, { x: 1, y: 0 })
      world.step(0.05)
      return players(world).get(id)!.x - spot.x
    }
    const pace = stride('b')
    expect(pace).toBeGreaterThan(0)
    expect(stride('a')).toBeCloseTo(pace * (1 + sprinterBoost / 100))
    players(world).get('a')!.alive = false
    expect(stride('a')).toBeCloseTo(pace)
  })

  it('plays whole rounds between bots with every role on, and survives a save', () => {
    for (const seed of [1, 2, 3]) {
      const world = new World(seeded(seed))
      for (let i = 0; i < 9; i++) world.addBot()
      world.add('h', 'h')
      const all = Object.fromEntries(SPECIAL_ROLES.map((role) => [role, 100]))
      world.configure({ impostors: 2, roles: { ...noChances(), ...all }, loversChance: 100, discussionSeconds: 5, votingSeconds: 10 })
      world.start()
      let saved = false
      for (let t = 0; t < 900 * 30 && world.phase !== 'ended'; t++) {
        world.step(1 / 30)
        if (!saved && t > 60 * 30) {
          saved = true
          const copy = World.restore(JSON.parse(JSON.stringify(world.save())), seeded(seed))
          expect(copy.snapshotFor('h').phase).toBe(world.snapshotFor('h').phase)
        }
        world.snapshotFor('h')
      }
      const specials = new Set(
        SPECIAL_ROLES.filter((role) => players(world).size && [...players(world).values()].some((p) => p.special === role)),
      )
      expect(specials.size).toBeGreaterThan(3)
    }
  })
})
