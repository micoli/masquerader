import { afterEach, describe, expect, it } from 'vitest'
import { BUILDINGS, type Building, DEFAULT_BUILDING, isWall } from '../building/building'
import { FIXTURE } from '../building/building.fixture'
import { isBlocked } from '../building/decor'
import { cellsOf } from '../building/geometry'
import { collides } from '../space/movement'
import { reachableFrom } from '../space/path'
import { canSee } from '../space/visibility'
import { MAX_PLAYERS, NAME_LENGTH, REJOIN_SECONDS } from './config'
import { BOT_NAMES, COLORS, SILHOUETTES } from './identity'
import { READY_MADE, READY_MADE_OUTFITS, type Wardrobe, wardrobeOf } from './outfit'
import { wearing } from './outfit.fixture'
import { World } from './world'

const ORIGINAL_ABBEY = BUILDINGS.abbey

const fill = (world: World, ids: string[]) => ids.forEach((id) => world.add(id, id))

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 30; i++) world.step(1 / 30)
}

describe.each(Object.values(BUILDINGS))('spawn in $id', (building) => {
  it('never puts a player inside a wall or furniture', () => {
    const world = new World(() => 0.5)
    ;(world as unknown as { current: Building }).current = building
    for (let i = 0; i < MAX_PLAYERS; i++) world.addBot()
    world.start()
    const stuck = world.snapshotFor('bot-1').players.filter(({ x, y }) => isBlocked(building, x, y))
    expect(stuck).toEqual([])
  })

  it.each(Array.from({ length: MAX_PLAYERS - 3 }, (_, i) => i + 4))('never puts the body of any of %i players against a wall', (count) => {
    const world = new World(() => 0.5)
    ;(world as unknown as { current: Building }).current = building
    for (let i = 0; i < count; i++) world.addBot()
    world.start()
    const stuck = world.snapshotFor('bot-1').players.filter(({ x, y }) => collides(building, x, y))
    expect(stuck).toEqual([])
  })
})

describe.each(Object.values(BUILDINGS))('rooms of $id', (building) => {
  it('can all be walked to from the spawn', () => {
    const reachable = reachableFrom(building, building.spawn)
    const cutOff = Object.entries(building.rooms).filter(
      ([, room]) => !cellsOf(room).some(({ x, y }) => !collides(building, x + 0.5, y + 0.5) && reachable({ x: x + 0.5, y: y + 0.5 })),
    )
    expect(cutOff.map(([name]) => name)).toEqual([])
  })
})

describe('walls', () => {
  it('block sight', () => {
    expect(isWall(FIXTURE, 12, 2.5)).toBe(true)
    expect(canSee(FIXTURE, { x: 9, y: 2.5 }, { x: 15, y: 2.5 })).toBe(false)
    expect(canSee(FIXTURE, { x: 9, y: 4.5 }, { x: 15, y: 4.5 })).toBe(true)
  })
})

describe('world', () => {
  it('gives each player a unique colour, up to the maximum', () => {
    const world = new World()
    for (let i = 0; i < MAX_PLAYERS; i++) expect(world.add(`p${i}`, 'x')).toBe(true)
    expect(world.add('extra', 'x')).toBe(false)
    const { roster } = world.snapshotFor('p0')
    expect(new Set(roster.map((p) => p.color)).size).toBe(MAX_PLAYERS)
  })

  it('sends a bot away to seat a human in a full game', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c'])
    for (let i = 0; i < MAX_PLAYERS - 3; i++) world.addBot()
    expect(world.add('newcomer', 'x')).toBe(true)
    const { roster } = world.snapshotFor('a')
    expect(roster).toHaveLength(MAX_PLAYERS)
    expect(roster.filter((p) => p.bot)).toHaveLength(MAX_PLAYERS - 4)
    expect(roster.some((p) => p.id === 'newcomer')).toBe(true)
  })

  it('refuses a human when a full game has no bot, and never ejects for a bot', () => {
    const world = new World()
    for (let i = 0; i < MAX_PLAYERS - 1; i++) world.add(`p${i}`, 'x')
    world.addBot()
    world.addBot()
    expect(world.snapshotFor('p0').roster.filter((p) => p.bot)).toHaveLength(1)
    expect(world.add('extra', 'x')).toBe(true)
    expect(world.add('late', 'x')).toBe(false)
  })

  it('only sends visible players during a round', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c', 'd'])
    world.start()
    // South first, to walk past the candelabra.
    world.setInput('b', { x: 0, y: 1 })
    run(world, 0.3)
    world.setInput('b', { x: -1, y: 0 })
    run(world, 7)
    expect(world.snapshotFor('a').players.map((p) => p.id)).not.toContain('b')
  })

  it('keeps bots moving without crossing walls', () => {
    const world = new World()
    for (let i = 0; i < 5; i++) world.addBot()
    world.revealAll = true
    world.start()
    const before = world.snapshotFor('bot-1').players
    run(world, 10)
    const after = world.snapshotFor('bot-1').players
    expect(after).not.toEqual(before)
    after.forEach((p) => expect(collides(DEFAULT_BUILDING, p.x, p.y)).toBe(false))
  })

  it('makes late joiners watch the round and play the next one', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c', 'd'])
    world.start()
    world.add('late', 'late')
    const watched = world.snapshotFor('late')
    expect(watched.spectating).toBe(true)
    expect(watched.role).toBeNull()
    expect(watched.players.map((p) => p.id).sort()).toEqual(['a', 'b', 'c', 'd', 'late'])
    expect(watched.players.find((p) => p.id === 'late')?.ghost).toBe(true)
    expect(world.snapshotFor('a').players.map((p) => p.id)).not.toContain('late')
    expect(world.snapshotFor('a').roster.map((p) => p.id)).not.toContain('late')
    expect(watched.roster.map((p) => p.id)).toContain('late')
    const before = watched.players.find((p) => p.id === 'late')!
    world.setInput('late', { x: 1, y: 0 })
    run(world, 1)
    expect(world.snapshotFor('late').players.find((p) => p.id === 'late')!.x).toBeGreaterThan(before.x)
    world.backToLobby()
    expect(world.snapshotFor('late').players).toHaveLength(5)
  })

  it('seats a late joiner in a full round only in place of a bot, ejected when the round is over', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c'])
    for (let i = 0; i < MAX_PLAYERS - 3; i++) world.addBot()
    world.start()
    const bots = MAX_PLAYERS - 3
    for (let i = 0; i < bots; i++) expect(world.add(`late${i}`, 'x')).toBe(true)
    expect(world.add('extra', 'x')).toBe(false)
    expect(world.snapshotFor('a').roster.filter((p) => p.bot)).toHaveLength(bots)
    world.backToLobby()
    const { roster } = world.snapshotFor('a')
    expect(roster).toHaveLength(MAX_PLAYERS)
    expect(roster.filter((p) => p.bot)).toHaveLength(0)
    expect(new Set(roster.map((p) => p.color)).size).toBe(MAX_PLAYERS)
  })

  it('refuses a late joiner in a full round without bots', () => {
    const world = new World()
    fill(
      world,
      Array.from({ length: MAX_PLAYERS }, (_, i) => `p${i}`),
    )
    world.start()
    expect(world.add('late', 'x')).toBe(false)
  })

  it('keeps the bot when a departed player frees the seat of a late joiner', () => {
    const world = new World()
    fill(
      world,
      Array.from({ length: MAX_PLAYERS - 1 }, (_, i) => `p${i}`),
    )
    world.addBot()
    world.start()
    expect(world.add('late', 'x')).toBe(true)
    world.disconnect('p0')
    run(world, REJOIN_SECONDS + 1)
    world.backToLobby()
    const { roster } = world.snapshotFor('late')
    expect(roster).toHaveLength(MAX_PLAYERS)
    expect(roster.filter((p) => p.bot)).toHaveLength(1)
  })

  it('holds the place of a disconnected player for a while', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c', 'd'])
    world.start()
    world.disconnect('a')
    run(world, REJOIN_SECONDS - 1)
    expect(world.has('a')).toBe(true)
    run(world, 2)
    expect(world.has('a')).toBe(false)
  })
})

describe('outfits', () => {
  const dress = (silhouette: string, color: string | null) => ({ wardrobe: wardrobeOf(wearing(silhouette)), color })
  const info = (world: World, id: string) => world.snapshotFor(id).roster.find((p) => p.id === id)!

  it('dresses a newcomer as they ask, with the colour they prefer when free', () => {
    const world = new World()
    world.add('a', 'a', false, dress(SILHOUETTES[4], COLORS[2]))
    world.add('b', 'b', false, dress(SILHOUETTES[4], COLORS[2]))
    expect(info(world, 'a')).toMatchObject({ outfit: wearing(SILHOUETTES[4]), color: COLORS[2] })
    expect(info(world, 'b').outfit.silhouette).toBe(SILHOUETTES[4])
    expect(info(world, 'b').color).not.toBe(COLORS[2])
  })

  it('dresses each bot in the ready-made outfit of its name', () => {
    const world = new World()
    world.addBot()
    const bot = world.snapshotFor('x').roster[0]
    expect(bot.name).toBe(BOT_NAMES[0])
    expect(bot.outfit).toEqual(READY_MADE_OUTFITS[BOT_NAMES[0]])
  })

  it('lets a player change outfit in the lobby, keeping their colour when the new one is worn', () => {
    const world = new World()
    world.add('a', 'a', false, dress(SILHOUETTES[0], COLORS[0]))
    world.add('b', 'b', false, dress(SILHOUETTES[0], COLORS[1]))
    world.act('a', { kind: 'dress', wardrobe: wardrobeOf(wearing(SILHOUETTES[5])), color: COLORS[1] })
    expect(info(world, 'a')).toMatchObject({ outfit: wearing(SILHOUETTES[5]), color: COLORS[0] })
    world.act('a', { kind: 'dress', wardrobe: wardrobeOf(wearing(SILHOUETTES[5])), color: COLORS[3] })
    expect(info(world, 'a').color).toBe(COLORS[3])
  })

  it('lets a player change outfit during a round, never colour, and announces it', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c', 'd'])
    world.start()
    const before = info(world, 'a')
    world.act('a', { kind: 'dress', wardrobe: wardrobeOf(wearing(SILHOUETTES[7])), color: COLORS[9] })
    expect(info(world, 'a')).toMatchObject({ outfit: wearing(SILHOUETTES[7]), color: before.color })
    expect(world.snapshotFor('b').identityChanges).toEqual([{ id: 1, kind: 'outfit', from: 'a', to: 'a' }])
  })

  it('announces a change of name during a round but not in the lobby', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c', 'd'])
    world.act('a', { kind: 'rename', name: 'lobby' })
    expect(world.snapshotFor('b').identityChanges).toEqual([])
    world.start()
    world.act('a', { kind: 'rename', name: 'alias' })
    world.act('a', { kind: 'rename', name: 'alias' })
    expect(world.snapshotFor('b').identityChanges).toEqual([{ id: 1, kind: 'name', from: 'lobby', to: 'alias' }])
  })

  it('lets a waiting player change outfit and colour freely and silently', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c', 'd'])
    world.start()
    world.add('late', 'late')
    world.act('late', { kind: 'dress', wardrobe: wardrobeOf(wearing(SILHOUETTES[7])), color: null })
    expect(info(world, 'late').outfit.silhouette).toBe(SILHOUETTES[7])
    expect(world.snapshotFor('a').identityChanges).toEqual([])
  })

  it('ignores what it does not know in an outfit', () => {
    const world = new World()
    world.add('a', 'a', false, dress(SILHOUETTES[2], null))
    world.act('a', { kind: 'dress', wardrobe: wardrobeOf(wearing('dragon')), color: '#123456' })
    expect(info(world, 'a').outfit.silhouette).toBe(SILHOUETTES[2])
  })

  describe('in each universe', () => {
    const horror = { ...BUILDINGS.abbey, universe: 'horror' as const }
    const [historical, other] = [wearing(SILHOUETTES[1]), { ...wearing(SILHOUETTES[2]), mask: null, cape: 'robe' }]
    const worlds = () => {
      BUILDINGS.abbey = horror
      const world = new World()
      world.add('a', 'a', false, { wardrobe: { ...wardrobeOf(historical), horror: other }, color: null })
      world.add('b', 'b')
      return world
    }
    const vote = (world: World) => {
      world.act('a', { kind: 'proposeBuilding', id: 'abbey' })
      world.act('b', { kind: 'voteBuilding', agree: true })
      world.step(1 / 30)
    }

    afterEach(() => {
      BUILDINGS.abbey = ORIGINAL_ABBEY
    })

    it('wears the outfit of the universe of the building', () => {
      const world = worlds()
      expect(info(world, 'a').outfit).toEqual(historical)
      vote(world)
      expect(info(world, 'a').outfit).toEqual(other)
    })

    it('keeps every outfit through a saved game, so that a successor can switch universe too', () => {
      const world = worlds()
      const copy = World.restore(JSON.parse(JSON.stringify(world.save())))
      vote(copy)
      expect(info(copy, 'a').outfit).toEqual(other)
    })

    it('dresses a bot in the ready-made outfit of its rank in the universe of the building', () => {
      const world = worlds()
      world.addBot()
      vote(world)
      const bot = world.snapshotFor('a').roster.find((player) => player.bot)!
      expect(bot.outfit).toEqual(READY_MADE.horror[0])
    })

    it('edits one universe without touching the others', () => {
      const world = worlds()
      world.act('a', {
        kind: 'dress',
        wardrobe: { ...wardrobeOf(historical), horror: { ...wearing(SILHOUETTES[3]), mask: null, cape: 'robe' } },
        color: null,
      })
      expect(info(world, 'a').outfit).toEqual(historical)
      vote(world)
      expect(info(world, 'a').outfit).toEqual({ ...wearing(SILHOUETTES[3]), mask: null, cape: 'robe' })
    })

    it('starts the other universes on a ready-made outfit', () => {
      const world = new World()
      world.add('a', 'a')
      const { wardrobe } = (world as unknown as { players: Map<string, { wardrobe: Wardrobe }> }).players.get('a')!
      expect(READY_MADE.horror).toContainEqual(wardrobe.horror)
    })
  })

  it('gives a latecomer their preferred colour back when it is free again', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c', 'd'])
    const wanted = info(world, 'd').color
    world.start()
    world.add('late', 'late', false, dress(SILHOUETTES[0], wanted))
    world.disconnect('d')
    world.backToLobby()
    expect(info(world, 'late').color).toBe(wanted)
  })
})

describe('rename', () => {
  const nameOf = (world: World, id: string) => world.snapshotFor(id).roster.find((p) => p.id === id)?.name

  it('changes the name of the player, trimmed and capped', () => {
    const world = new World()
    world.add('a', 'Alice')
    world.act('a', { kind: 'rename', name: `  ${'x'.repeat(100)}  ` })
    expect(nameOf(world, 'a')).toBe('x'.repeat(NAME_LENGTH))
  })

  it('ignores an empty name', () => {
    const world = new World()
    world.add('a', 'Alice')
    world.act('a', { kind: 'rename', name: '   ' })
    expect(nameOf(world, 'a')).toBe('Alice')
  })
})
