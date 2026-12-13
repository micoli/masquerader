import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_BUILDING } from '../building/building'
import type { Player } from '../core/player'
import type { Action, Note } from '../core/types'
import { World } from '../core/world'
import type { SpecialRole } from '../roles/roles'
import { seeded } from '../sim/simulate'
import { Bot } from './bot'
import { BotPowers } from './botPowers'
import type { PowerReach } from './difficulty'

type Thinker = Player & { brain: Bot }

const roomName = Object.keys(DEFAULT_BUILDING.rooms)[0]!
const room = DEFAULT_BUILDING.rooms[roomName]!
const inside = { x: room.x + room.width / 2, y: room.y + room.height / 2 }

const player = (id: string, extra: Partial<Player> = {}): Thinker =>
  ({
    id,
    alive: true,
    waiting: false,
    vent: null,
    role: 'crewmate',
    special: null,
    killCooldown: 0,
    ...inside,
    ...extra,
    brain: new Bot(() => 0.5),
  }) as unknown as Thinker

interface Setup {
  trail?: { x: number; y: number }[]
  ready?: boolean
  reach?: PowerReach
  notes?: Note[]
  target?: string | null
  watched?: boolean
  others?: Player[]
}

const setup = ({ trail = [], ready = true, reach = 'all', notes = [], target = null, watched = false, others = [] }: Setup = {}) => {
  const acts: { id: string; action: Action }[] = []
  const scene = {
    players: () => others,
    actionsFor: () => ({ power: { ready, target } }),
    act: (id: string, action: Action) => acts.push({ id, action }),
    watches: () => true,
    random: () => 0.5,
    building: () => DEFAULT_BUILDING,
    notebook: () => notes,
    trail: () => trail,
    reach: () => reach,
  }
  const eyes = { crew: () => others, watched: () => watched, closestTo: () => undefined }
  return { acts, powers: new BotPowers(scene as never, eyes) }
}

const holding = (special: SpecialRole, extra: Partial<Player> = {}) => player('me', { special, ...extra })

describe('bot powers', () => {
  it('uses none on the easy level, the simple ones on normal and all on hard', () => {
    const forger = holding('forger')
    const teller = holding('fortuneTeller')
    expect(setup({ reach: 'none' }).powers.permits('fortuneTeller')).toBe(false)
    expect(setup({ reach: 'simple' }).powers.permits('fortuneTeller')).toBe(true)
    expect(setup({ reach: 'simple' }).powers.permits(forger.special!)).toBe(false)
    expect(setup({ reach: 'all' }).powers.permits(teller.special!)).toBe(true)
    expect(setup({ reach: 'all' }).powers.permits('forger')).toBe(true)
  })

  it('protects the nearest player in sight with the bodyguard power', () => {
    const near = player('near', { x: inside.x + 1 })
    const far = player('far', { x: inside.x + 2 })
    const { acts, powers } = setup({ others: [far, near] })
    powers.use(holding('bodyguard'), 0.1)
    expect(acts).toEqual([{ id: 'me', action: { kind: 'power', target: 'near' } }])
  })

  it('never picks a pocket under the eyes of a crewmate', () => {
    const victim = player('victim')
    const seen = setup({ target: 'victim', watched: true, others: [victim] })
    seen.powers.use(holding('pickpocket', { role: 'impostor' }), 0.1)
    expect(seen.acts).toEqual([])
    const unseen = setup({ target: 'victim', others: [victim] })
    unseen.powers.use(holding('pickpocket', { role: 'impostor' }), 0.1)
    expect(unseen.acts).toHaveLength(1)
  })

  it('disguises itself only shortly before it can kill', () => {
    const early = setup({ target: 'x' })
    early.powers.use(holding('forger', { role: 'impostor', killCooldown: 30 }), 0.1)
    expect(early.acts).toEqual([])
    const ready = setup({ target: 'x' })
    ready.powers.use(holding('forger', { role: 'impostor', killCooldown: 4 }), 0.1)
    expect(ready.acts).toHaveLength(1)
  })

  it('puts out the lights of the room it stands in when prey is around', () => {
    const { acts, powers } = setup({ others: [player('prey')] })
    powers.use(holding('prompter', { role: 'impostor', killCooldown: 0 }), 0.1)
    expect(acts).toEqual([{ id: 'me', action: { kind: 'power', room: roomName } }])
  })

  it('bets on whoever it votes for, but only as a gambler', () => {
    const { acts, powers } = setup()
    powers.bet(holding('gambler'), 'suspect')
    powers.bet(holding('butler'), 'suspect')
    expect(acts).toEqual([{ id: 'me', action: { kind: 'bet', target: 'suspect' } }])
  })

  it('suspects whoever the register put in the room of the body', () => {
    const butler = holding('butler')
    const notes: Note[] = [{ kind: 'register', rooms: [{ room: roomName, players: ['culprit', 'me', 'victim'] }] }]
    const { powers } = setup({ notes })
    powers.read(butler, { ...inside, id: 'victim' })
    expect(butler.brain.suspicion.found(() => true).map(([id]) => id)).toEqual(['culprit'])
    expect(butler.brain.notesRead).toBe(1)
  })

  it('weighs the door log of the doorman once', () => {
    const doorman = holding('doorman')
    const notes: Note[] = [{ kind: 'door', room: roomName, player: 'culprit', enter: true, at: 4 }]
    const { powers } = setup({ notes })
    powers.read(doorman, { ...inside, id: 'victim' })
    powers.read(doorman, undefined)
    expect(doorman.brain.suspicion.found(() => true).map(([id]) => id)).toEqual(['culprit'])
  })

  it('suspects the player it scented when the trail passes the body', () => {
    const perfumer = holding('perfumer')
    perfumer.brain.scented = 'culprit'
    perfumer.brain.scentTrail = [{ x: inside.x + 1, y: inside.y }]
    setup().powers.read(perfumer, { ...inside, id: 'victim' })
    expect(perfumer.brain.suspicion.found(() => true).map(([id]) => id)).toEqual(['culprit'])
  })

  it('forges a suspicion in the name of another crewmate, once it has spoken', () => {
    const author = player('author')
    const target = player('target')
    const meeting = { remarksSince: vi.fn(() => []), muted: new Set<string>() }
    const { acts, powers } = setup({ others: [target, author] })
    powers.forge(holding('falseWitness', { role: 'impostor' }), meeting as never, () => 'target')
    expect(acts).toEqual([])
    meeting.remarksSince.mockReturnValue([{ from: 'me' }] as never)
    powers.forge(holding('falseWitness', { role: 'impostor' }), meeting as never, () => 'target')
    expect(acts).toEqual([{ id: 'me', action: { kind: 'power', target: 'author', about: 'target' } }])
  })
})

interface Inside {
  players: Map<string, Player>
}

const round = (difficulty: 'easy' | 'hard') => {
  const world = new World(seeded(5))
  for (let i = 0; i < 5; i++) world.addBot()
  world.configure({ botDifficulty: difficulty, discussionSeconds: 5, votingSeconds: 10 })
  world.start()
  const players = (world as unknown as Inside).players
  const [teller, other] = [...players.values()].filter((p) => p.role === 'crewmate')
  teller!.special = 'fortuneTeller'
  Object.assign(other!, { x: teller!.x + 1, y: teller!.y })
  return { world, teller: teller!, other: other! }
}

describe('bot powers over time', () => {
  it('forgets the trail once the scent is over', () => {
    const perfumer = holding('perfumer')
    perfumer.brain.scented = 'culprit'
    perfumer.brain.scentTrail = [{ x: inside.x, y: inside.y }]
    setup({ ready: false }).powers.use(perfumer, 0.1)
    expect(perfumer.brain.scentTrail).toEqual([])
    setup().powers.read(perfumer, { ...inside, id: 'victim' })
    expect(perfumer.brain.suspicion.found(() => true)).toEqual([])
  })

  it('judges a foiled kill when the warning comes', () => {
    const guard = holding('bodyguard')
    const ward = player('ward', { x: inside.x + 1 })
    const culprit = player('culprit', { x: inside.x + 2 })
    const notes: Note[] = [{ kind: 'warning', victim: 'ward' }]
    const acts: Action[] = []
    const scene = {
      players: () => [guard, ward, culprit],
      actionsFor: () => ({ power: { ready: false, target: null } }),
      act: (_id: string, action: Action) => acts.push(action),
      watches: () => true,
      random: () => 0.5,
      notebook: () => notes,
      trail: () => [],
      reach: () => 'all' as const,
    }
    const closestTo = vi.fn(() => 'culprit')
    const powers = new BotPowers(scene as never, { crew: () => [], watched: () => false, closestTo })
    powers.use(guard, 0.1)
    powers.use(guard, 0.1)
    expect(closestTo).toHaveBeenCalledTimes(1)
    expect(guard.brain.suspicion.found(() => true).map(([id]) => id)).toEqual(['culprit'])
  })

  it('does not look for a victim to blame when its power cannot be used', () => {
    const meeting = { remarksSince: () => [{ from: 'me' }], muted: new Set<string>() }
    const aim = vi.fn(() => 'target')
    const { acts, powers } = setup({ ready: false })
    powers.forge(holding('falseWitness', { role: 'impostor' }), meeting as never, aim)
    expect(aim).not.toHaveBeenCalled()
    expect(acts).toEqual([])
  })
})

describe('bot powers in a round', () => {
  it('makes a hard fortune teller draw a card, but not an easy one', () => {
    const hard = round('hard')
    for (let i = 0; i < 90; i++) hard.world.step(1 / 30)
    expect(hard.world.snapshotFor(hard.teller.id).notebook.length).toBeGreaterThan(0)
    const easy = round('easy')
    for (let i = 0; i < 90; i++) easy.world.step(1 / 30)
    expect(easy.world.snapshotFor(easy.teller.id).notebook).toEqual([])
  })
})

describe('a firefighter bot', () => {
  it('repairs the boiler alone by standing at a station', () => {
    const world = new World(seeded(3))
    for (let i = 0; i < 5; i++) world.addBot()
    world.configure({ botDifficulty: 'easy', impostors: 1 })
    world.start()
    const players = (world as unknown as Inside).players
    const [fighter] = [...players.values()].filter((p) => p.role === 'crewmate')
    players.forEach((p) => {
      if (p === fighter || p.role === 'impostor') Object.assign(p, p === fighter ? {} : { x: 33, y: 25, brain: null })
      else Object.assign(p, { x: 33, y: 25, brain: null })
    })
    fighter!.special = 'firefighter'
    world.step(1 / 30)
    const impostor = [...players.values()].find((p) => p.role === 'impostor')!
    ;(world as unknown as { startSabotage: (p: Player, kind: string) => void }).startSabotage(impostor, 'boiler')
    for (let t = 0; t < 60 * 30 && world.snapshotFor(fighter!.id).sabotage; t++) world.step(1 / 30)
    expect(world.snapshotFor(fighter!.id).sabotage).toBeNull()
    expect(world.phase).toBe('playing')
  })
})
