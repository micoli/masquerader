import { describe, expect, it } from 'vitest'
import { DEFAULT_BUILDING, type Vent } from '../building/building'
import { middleOf } from '../building/geometry'
import { locate, nextTo, spots } from '../building/locate'
import { EMERGENCY_COOLDOWN, OPENING_KILL_COOLDOWN } from '../core/config'
import { distance, type Player } from '../core/player'
import type { BotDifficulty } from '../core/settings'
import { World } from '../core/world'
import { stationOf } from '../rules/tasks'

const seeded = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647

const run = (world: World, seconds: number, until: () => boolean = () => false) => {
  for (let i = 0; i < Math.ceil(seconds * 30) && !until(); i++) world.step(1 / 30)
}

// "human" is a still player whose role is forced; the others are bots.
const startRound = (role: 'impostor' | 'crewmate', seed = 7, botDifficulty: BotDifficulty = 'normal') => {
  const world = new World(seeded(seed))
  world.add('human', 'human')
  for (let i = 0; i < 4; i++) world.addBot()
  world.forcedRoles.set('human', role)
  if (role === 'crewmate') world.forcedRoles.set('bot-1', 'impostor')
  world.configure({ discussionSeconds: 15, votingSeconds: 30, botDifficulty })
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

// A point of the floor around a vent: towards the middle of its room.
const fromVent = (vent: Vent, reach: number) => {
  const middle = middleOf(DEFAULT_BUILDING.rooms[vent.room]!)
  const length = Math.hypot(middle.x - vent.x, middle.y - vent.y)
  return { x: vent.x + ((middle.x - vent.x) * reach) / length, y: vent.y + ((middle.y - vent.y) * reach) / length }
}

const roomsAwayFromSpawn = () => {
  const place = locate(DEFAULT_BUILDING, DEFAULT_BUILDING.spawn)
  return Object.entries(DEFAULT_BUILDING.rooms).filter(([name]) => !(place && 'room' in place && place.room === name))
}

describe('bots', () => {
  it('remembers the rooms where it saw a player', () => {
    const { world, players, put } = startRound('crewmate')
    isolate(players, ['bot-2', 'human'])
    const [name, room] = Object.entries(DEFAULT_BUILDING.rooms)[0]
    const center = { x: room.x + room.width / 2, y: room.y + room.height / 2 }
    put('bot-2', center.x - 1, center.y)
    put('human', center.x + 1, center.y)
    players.get('bot-2')!.brain!.steer = () => ({ x: 0, y: 0 })
    run(world, 1)
    const trail = players.get('bot-2')!.brain!.trail
    expect(trail.of('human').map(({ spot }) => spot)).toEqual([{ room: name }])
    expect(trail.of('bot-2').map(({ spot }) => spot)).toEqual([{ room: name }])
  })

  it('wanders for a few seconds once a task is done, then goes back to its tasks', () => {
    const { world, players, put } = startRound('crewmate')
    isolate(players, ['bot-2'])
    const bot = players.get('bot-2')!
    const station = stationOf(bot.tasks.find(stationOf)!)!
    put('bot-2', station.x, station.y)
    run(world, 10, () => !!bot.brain!.wander)
    expect(bot.brain!.wander).not.toBeNull()
    run(world, 40, () => !bot.brain!.wander)
    expect(bot.brain!.wander).toBeNull()
  })

  it('hunts a lone crewmate, then escapes through a passage', () => {
    const { world, players, put } = startRound('crewmate')
    isolate(players, ['bot-1', 'human'])
    run(world, OPENING_KILL_COOLDOWN + 1)
    const [vent] = DEFAULT_BUILDING.vents
    const hunter = fromVent(vent, 2)
    const prey = fromVent(vent, 3.5)
    put('bot-1', hunter.x, hunter.y)
    put('human', prey.x, prey.y)
    run(world, 5, () => !players.get('human')!.alive)
    expect(players.get('human')!.alive).toBe(false)
    run(world, 5, () => !!players.get('bot-1')!.vent)
    expect(players.get('bot-1')!.vent).not.toBeNull()
    run(world, 10, () => !players.get('bot-1')!.vent)
    expect(players.get('bot-1')!.vent).toBeNull()
  })

  describe.each([
    ['easy', true],
    ['normal', false],
    ['hard', false],
  ] as const)('an impostor on %s with its kill ready next to a lone crewmate', (difficulty, strikesAtOnce) => {
    it(strikesAtOnce ? 'strikes at once' : 'holds back a moment before striking', () => {
      const { world, players, put } = startRound('crewmate', 7, difficulty)
      isolate(players, ['bot-1', 'human'])
      const [vent] = DEFAULT_BUILDING.vents
      put('bot-1', vent.x - 3, vent.y - 2)
      put('human', vent.x - 3.5, vent.y - 2.5)
      players.get('bot-1')!.killCooldown = 0
      run(world, 1.5, () => !players.get('human')!.alive)
      expect(players.get('human')!.alive).toBe(!strikesAtOnce)
      run(world, 12, () => !players.get('human')!.alive)
      expect(players.get('human')!.alive).toBe(false)
    })
  })

  it('walks to the room where it saw crewmates after a kill, far from the body', () => {
    const { world, players } = startRound('crewmate', 1, 'normal')
    isolate(players, ['bot-1'])
    const impostor = players.get('bot-1')!
    const [name] = Object.entries(DEFAULT_BUILDING.rooms).find(
      ([, { x, y, width, height }]) => distance({ x: x + width / 2, y: y + height / 2 }, DEFAULT_BUILDING.spawn) > 8,
    )!
    const { brain } = impostor
    brain!.trail.note('bot-2', { room: name }, 0)
    Object.assign(impostor, { killCooldown: 100 })
    Object.assign(brain!, { coverUntil: 1000, killedAt: DEFAULT_BUILDING.spawn })
    run(world, 25, () => {
      const place = locate(DEFAULT_BUILDING, impostor)
      return !!place && 'room' in place && place.room === name
    })
    expect(locate(DEFAULT_BUILDING, impostor)).toEqual({ room: name })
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

  it('follows a lone accusation', () => {
    const { world, put } = startRound('impostor', 1)
    run(world, EMERGENCY_COOLDOWN + 1)
    put('human', DEFAULT_BUILDING.spawn.x, DEFAULT_BUILDING.spawn.y)
    world.act('human', { kind: 'emergency' })
    world.act('human', { kind: 'remark', remark: 'sawKill', about: 'bot-2' })
    run(world, 30, () => world.snapshotFor('human').meeting?.stage === 'voting')
    world.act('human', { kind: 'vote', target: 'bot-2' })
    run(world, 40, () => !!world.snapshotFor('human').meeting?.result)
    expect(world.snapshotFor('human').meeting?.result?.ejected).toBe('bot-2')
  })

  it('ignores conflicting accusations about others', () => {
    const world = new World(seeded(7))
    world.add('human', 'human')
    world.add('other', 'other')
    for (let i = 0; i < 3; i++) world.addBot()
    world.forcedRoles.set('human', 'impostor')
    world.configure({ discussionSeconds: 15, votingSeconds: 30 })
    world.start()
    const players = (world as unknown as { players: Map<string, Player> }).players
    run(world, EMERGENCY_COOLDOWN + 1)
    Object.assign(players.get('human')!, DEFAULT_BUILDING.spawn)
    world.act('human', { kind: 'emergency' })
    world.act('human', { kind: 'remark', remark: 'sawKill', about: 'bot-1' })
    world.act('other', { kind: 'remark', remark: 'sawVent', about: 'bot-2' })
    run(world, 30, () => world.snapshotFor('human').meeting?.stage === 'voting')
    world.act('human', { kind: 'vote', target: null })
    world.act('other', { kind: 'vote', target: null })
    run(world, 30, () => !!world.snapshotFor('human').meeting?.result)
    const votes = world.snapshotFor('human').meeting?.result?.votes ?? {}
    expect(votes['bot-3']).toBeNull()
  })

  describe('an alibi belied by what a bot saw', () => {
    // bot-2 watches the human in one room, then the human rings the bell and claims another room.
    const lie = (difficulty: BotDifficulty) => {
      const { world, players, put } = startRound('impostor', 7, difficulty)
      isolate(players, ['bot-2', 'human'])
      const [[seenName, seen], ...others] = roomsAwayFromSpawn()
      const [, claimed] = others.find(([name]) => !nextTo(spots(DEFAULT_BUILDING), { room: seenName }, { room: name }))!
      const center = { x: seen.x + seen.width / 2, y: seen.y + seen.height / 2 }
      put('bot-2', center.x - 1, center.y)
      put('human', center.x + 1, center.y)
      players.get('bot-2')!.brain!.steer = () => ({ x: 0, y: 0 })
      run(world, EMERGENCY_COOLDOWN + 1)
      put('human', DEFAULT_BUILDING.spawn.x, DEFAULT_BUILDING.spawn.y)
      world.act('human', { kind: 'emergency' })
      const claim = locate(DEFAULT_BUILDING, { x: claimed.x + claimed.width / 2, y: claimed.y + claimed.height / 2 })!
      world.act('human', { kind: 'remark', remark: 'alibi', about: null, spot: claim })
      run(world, 50, () => !!world.snapshotFor('human').meeting?.result)
      return world.snapshotFor('human').meeting!
    }

    it('is contradicted and voted against', () => {
      const meeting = lie('normal')
      const said = meeting.chat.filter((entry) => entry.from === 'bot-2')
      expect(said).toContainEqual(expect.objectContaining({ remark: 'contradiction', about: 'human' }))
      expect(meeting.result?.votes['bot-2']).toBe('human')
    })

    it('goes unnoticed by naive bots', () => {
      const meeting = lie('easy')
      const said = meeting.chat.filter((entry) => entry.from === 'bot-2')
      expect(said.some((entry) => 'remark' in entry && entry.remark === 'contradiction')).toBe(false)
      expect(meeting.result?.votes['bot-2']).toBeNull()
    })
  })

  it('retorts against whoever falsely accuses it', () => {
    const { world, put } = startRound('impostor', 2)
    run(world, EMERGENCY_COOLDOWN + 1)
    put('human', DEFAULT_BUILDING.spawn.x, DEFAULT_BUILDING.spawn.y)
    world.act('human', { kind: 'emergency' })
    world.act('human', { kind: 'remark', remark: 'sawKill', about: 'bot-2' })
    run(world, 50, () => !!world.snapshotFor('human').meeting?.result)
    const meeting = world.snapshotFor('human').meeting!
    expect(meeting.chat).toContainEqual({ from: 'bot-2', remark: 'suspect', about: 'human' })
    expect(meeting.result?.votes['bot-2']).toBe('human')
  })

  it('gives its alibi with the player it was with', () => {
    const { world, players, put } = startRound('impostor')
    isolate(players, ['bot-2', 'human'])
    const [[name, room]] = roomsAwayFromSpawn()
    const center = { x: room.x + room.width / 2, y: room.y + room.height / 2 }
    put('bot-2', center.x - 1, center.y)
    put('human', center.x + 1, center.y)
    players.get('bot-2')!.brain!.steer = () => ({ x: 0, y: 0 })
    run(world, EMERGENCY_COOLDOWN + 1)
    put('human', DEFAULT_BUILDING.spawn.x, DEFAULT_BUILDING.spawn.y)
    world.act('human', { kind: 'emergency' })
    run(world, 15)
    const said = world.snapshotFor('human').meeting!.chat.filter((entry) => entry.from === 'bot-2')
    expect(said).toContainEqual({ from: 'bot-2', remark: 'alibi', about: 'human', spot: { room: name } })
  })

  it('tells its proof before its alibi, and says three things at most', () => {
    const { world, players, put } = startRound('crewmate')
    players.get('bot-1')!.killCooldown = Infinity
    run(world, EMERGENCY_COOLDOWN + 1)
    const { suspicion } = players.get('bot-2')!.brain!
    suspicion.witness('bot-1', 'sawKill')
    suspicion.witness('bot-3', 'nearBody')
    suspicion.witness('bot-4', 'nearBody')
    suspicion.witness('human', 'contradiction', { room: 'library' })
    put('human', DEFAULT_BUILDING.spawn.x, DEFAULT_BUILDING.spawn.y)
    world.act('human', { kind: 'emergency' })
    run(world, 40)
    const said = world.snapshotFor('human').meeting!.chat.filter((entry) => entry.from === 'bot-2')
    expect(said.map((entry) => 'remark' in entry && entry.remark)).toEqual(['sawKill', 'alibi', 'contradiction'])
  })

  it('lies as an impostor: an alibi, then a crewmate to blame and vote against', () => {
    const { world } = startRound('crewmate', 1)
    run(world, 120, () => !!world.snapshotFor('human').meeting?.result)
    const meeting = world.snapshotFor('human').meeting!
    const said = meeting.chat.filter((entry) => entry.from === 'bot-1')
    expect(said[0]).toMatchObject({ remark: 'alibi' })
    const blamed = said.find((entry) => 'remark' in entry && entry.remark !== 'alibi')
    expect(blamed).toMatchObject({ remark: expect.stringMatching(/suspect|nearBody|sawKill/) })
    expect(meeting.result?.votes['bot-1']).toBe(blamed && 'about' in blamed ? blamed.about : undefined)
  })

  it('makes devious accomplices vouch for each other', () => {
    const world = new World(seeded(3))
    world.add('human', 'human')
    for (let i = 0; i < 6; i++) world.addBot()
    world.forcedRoles.set('bot-1', 'impostor')
    world.forcedRoles.set('bot-2', 'impostor')
    world.configure({ impostors: 2, discussionSeconds: 15, votingSeconds: 30, botDifficulty: 'hard' })
    world.start()
    const players = (world as unknown as { players: Map<string, Player> }).players
    isolate(players, ['bot-1', 'bot-2', 'human'])
    const far = (room: { x: number; y: number }) => Math.min(distance(room, DEFAULT_BUILDING.spawn), distance(room, { x: 33, y: 25 }))
    const [[, hideout]] = roomsAwayFromSpawn().sort(([, a], [, b]) => far(b) - far(a))
    ;['bot-1', 'bot-2'].forEach((id, i) => {
      Object.assign(players.get(id)!, { x: hideout.x + 1 + i, y: hideout.y + 1, killCooldown: 999 })
      players.get(id)!.brain!.steer = () => ({ x: 0, y: 0 })
    })
    run(world, EMERGENCY_COOLDOWN + 1)
    Object.assign(players.get('human')!, DEFAULT_BUILDING.spawn)
    world.act('human', { kind: 'emergency' })
    run(world, 15)
    const alibis = world
      .snapshotFor('human')
      .meeting!.chat.filter((entry) => 'remark' in entry && entry.remark === 'alibi' && ['bot-1', 'bot-2'].includes(entry.from))
    expect(alibis.map((entry) => 'about' in entry && entry.about).sort()).toEqual(['bot-1', 'bot-2'])
    expect('spot' in alibis[0]! && alibis[0].spot).toEqual('spot' in alibis[1]! && alibis[1].spot)
  })
})
