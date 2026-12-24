import { describe, expect, it } from 'vitest'
import type { SpecialRole } from '../roles/roles'
import { noChances, SPECIAL_ROLES } from '../roles/roles'
import { BADGES, badgeText, stationText } from './codes'
import { isRealRole } from './realRoles'
import type { RealWorld } from './realWorld'
import {
  BOILER_A,
  BOILER_B,
  badgeOf,
  EMERGENCY,
  fateOf,
  gatherAndTalk,
  holdMeeting,
  idsOf,
  playing,
  reload,
  run,
  scan,
  scatterAgain,
} from './realWorld.fixture'

const NOTHING = { kind: 'nothing' }

const ownOf = (world: RealWorld, id: string) => world.snapshotFor(id).own!

// A round of 8 where one player has the role, and `guests` are plain crewmates.
const withRole = (role: SpecialRole | null, settings = {}) => {
  const world = playing(8, { impostors: 1, roles: { ...noChances(), ...(role && { [role]: 100 }) }, ...settings })
  run(world, 16)
  const ids = world.snapshotFor('p0').roster.map(({ id }) => id)
  return {
    world,
    holder: ids.find((id) => ownOf(world, id).special === role)!,
    impostor: idsOf(world, 'impostor')[0]!,
    guests: idsOf(world, 'crewmate').filter((id) => !ownOf(world, id).special && !ownOf(world, id).lover),
  }
}

const callMeeting = (world: RealWorld, caller: string): void => {
  scan(world, caller, stationText(EMERGENCY))
  gatherAndTalk(world)
}

const openTask = (world: RealWorld, id: string) => scan(world, id, stationText(ownOf(world, id).tasks[0]!.station!))

describe('roles of a real house', () => {
  it('are these ones', () => {
    expect(SPECIAL_ROLES.filter(isRealRole).sort()).toEqual(
      [
        'archivist',
        'blackmailer',
        'bodyguard',
        'firefighter',
        'fortuneTeller',
        'gambler',
        'jester',
        'penitent',
        'pickpocket',
        'poisoner',
      ].sort(),
    )
  })
})

describe('fortune teller', () => {
  it('draws a card by scanning a back, once between two meetings, for their eyes only', () => {
    const { world, holder, guests, impostor } = withRole('fortuneTeller')
    world.act(holder, { kind: 'arm' })
    expect(ownOf(world, holder).power).toMatchObject({ byScan: true, armed: true })
    expect(scan(world, holder, badgeOf(guests[0]!))).toEqual({ kind: 'used' })
    expect(ownOf(world, holder)).toMatchObject({ power: { armed: false, wait: 'meeting' }, notes: [{ kind: 'fortune', a: guests[0] }] })
    expect(ownOf(world, guests[0]!).notes).toEqual([])
    expect(ownOf(world, impostor).notes).toEqual([])
    world.act(holder, { kind: 'arm' })
    expect(ownOf(world, holder).power?.armed).toBe(false)
    scan(world, guests[1]!, stationText(EMERGENCY))
    holdMeeting(world)
    scatterAgain(world)
    expect(ownOf(world, holder).power).toMatchObject({ ready: true })
  })

  it('does nothing without arming the power, and can change their mind', () => {
    const { world, holder, guests } = withRole('fortuneTeller')
    expect(scan(world, holder, badgeOf(guests[0]!))).toEqual(NOTHING)
    world.act(holder, { kind: 'arm' })
    world.act(holder, { kind: 'arm' })
    expect(scan(world, holder, badgeOf(guests[0]!))).toEqual(NOTHING)
    expect(ownOf(world, holder).notes).toEqual([])
  })

  it('is refused like any other scan on a badge nobody wears or their own, and a meeting disarms', () => {
    const { world, holder, guests } = withRole('fortuneTeller')
    world.act(holder, { kind: 'arm' })
    expect(scan(world, holder, badgeText(BADGES.at(-1)!))).toEqual(NOTHING)
    expect(scan(world, holder, badgeOf(holder))).toEqual(NOTHING)
    expect(ownOf(world, holder).power?.armed).toBe(true)
    scan(world, guests[0]!, stationText(EMERGENCY))
    expect(ownOf(world, holder).power?.armed).toBe(false)
  })
})

describe('bodyguard', () => {
  it('foils a murder, which looks like any refusal, and is warned', () => {
    const { world, holder, guests, impostor } = withRole('bodyguard')
    world.act(holder, { kind: 'power', target: guests[0]! })
    expect(ownOf(world, holder).power).toMatchObject({ byScan: false, wait: 'meeting' })
    const resumed = reload(world)
    expect(scan(resumed, impostor, badgeOf(guests[0]!))).toEqual(NOTHING)
    expect(fateOf(resumed, guests[0]!)).toBe('alive')
    expect(ownOf(resumed, holder).notes).toEqual([{ kind: 'warning', victim: guests[0] }])
  })

  it('protects until the next meeting only', () => {
    const { world, holder, guests, impostor } = withRole('bodyguard')
    world.act(holder, { kind: 'power', target: guests[0]! })
    scan(world, guests[1]!, stationText(EMERGENCY))
    holdMeeting(world)
    scatterAgain(world)
    run(world, 16)
    expect(scan(world, impostor, badgeOf(guests[0]!))).toEqual({ kind: 'killed' })
  })
})

describe('firefighter', () => {
  it('repairs the boiler alone, with both codes', () => {
    const { world, holder, impostor } = withRole('firefighter')
    world.act(impostor, { kind: 'sabotage', sabotage: 'boiler' })
    scan(world, holder, stationText(BOILER_A))
    expect(world.snapshotFor(holder).sabotage).not.toBeNull()
    scan(world, holder, stationText(BOILER_B))
    expect(world.snapshotFor(holder).sabotage).toBeNull()
  })
})

describe('pickpocket', () => {
  it('closes the station window of a guest, who starts the step again', () => {
    const { world, holder, guests } = withRole('pickpocket')
    const [guest] = guests
    openTask(world, guest!)
    expect(world.snapshotFor(guest!).open).not.toBeNull()
    world.act(holder, { kind: 'arm' })
    expect(scan(world, holder, badgeOf(guest!))).toEqual({ kind: 'used' })
    expect(world.snapshotFor(guest!)).toMatchObject({ open: null, own: { fate: 'alive' } })
    expect(ownOf(world, holder).power).toMatchObject({ armed: false, cooldown: 30 })
    expect(openTask(world, guest!)).toEqual({ kind: 'opened' })
  })

  it('is refused on a guest who does nothing, without using the power nor killing', () => {
    const { world, holder, guests } = withRole('pickpocket')
    world.act(holder, { kind: 'arm' })
    expect(scan(world, holder, badgeOf(guests[0]!))).toEqual(NOTHING)
    expect(ownOf(world, holder).power).toMatchObject({ armed: false, ready: true })
    expect(fateOf(world, guests[0]!)).toBe('alive')
    expect(scan(world, holder, badgeOf(guests[0]!))).toEqual({ kind: 'killed' })
  })
})

describe('penitent', () => {
  it('reveals the first impostor who voted against them', () => {
    const { world, holder, guests, impostor } = withRole('penitent')
    callMeeting(world, guests[0]!)
    world.snapshotFor('p0').roster.forEach(({ id }) => world.act(id, { kind: 'vote', target: id === holder ? null : holder }))
    run(world, 0.2)
    expect(world.snapshotFor(guests[0]!).meeting?.result).toMatchObject({ ejected: holder, penitence: { impostor } })
  })
})

describe('archivist', () => {
  it('alone sees each vote as it is cast', () => {
    const { world, holder, guests } = withRole('archivist')
    callMeeting(world, guests[0]!)
    world.act(guests[0]!, { kind: 'vote', target: guests[1]! })
    expect(world.snapshotFor(holder).meeting?.ballots).toEqual({ [guests[0]!]: guests[1] })
    expect(world.snapshotFor(guests[1]!).meeting?.ballots).toBeUndefined()
  })
})

describe('jester', () => {
  it('wins when ejected, and ends the round', () => {
    const { world, holder, guests } = withRole('jester')
    scan(world, guests[0]!, stationText(EMERGENCY))
    holdMeeting(world, holder)
    expect(world.snapshotFor(holder).outcome?.winner).toBe('jester')
  })
})

describe('blackmailer', () => {
  it('wins with whoever wins once their target is ejected', () => {
    const { world, holder, impostor } = withRole('blackmailer')
    const [note] = ownOf(world, holder).notes
    const target = note?.kind === 'blackmail' ? note.target : ''
    scan(world, holder, stationText(EMERGENCY))
    holdMeeting(world, target)
    if (target !== impostor) {
      scatterAgain(world)
      run(world, 16)
      scan(world, idsOf(world, 'crewmate').find((id) => id !== target && id !== holder)!, stationText(EMERGENCY))
      holdMeeting(world, impostor)
    }
    const won = world.snapshotFor(holder).outcome?.summary.players.find(({ id }) => id === holder)?.won
    expect(won).toBe(true)
  })
})

describe('gambler', () => {
  it('counts right bets, placed before voting', () => {
    const { world, holder, guests } = withRole('gambler')
    callMeeting(world, guests[0]!)
    world.act(guests[1]!, { kind: 'bet', target: guests[2]! })
    world.act(holder, { kind: 'bet', target: guests[2]! })
    expect(world.snapshotFor(guests[1]!).meeting?.bet).toBeUndefined()
    expect(world.snapshotFor(holder).meeting?.bet).toBe(guests[2])
    holdMeeting(world, guests[2])
    expect(ownOf(world, holder).power?.tally).toBe(1)
  })
})

describe('lovers', () => {
  const inLove = () => {
    const found = withRole(null, { loversChance: 100 })
    const lover = found.world.snapshotFor('p0').roster.find(({ id }) => ownOf(found.world, id).lover && id !== found.impostor)!.id
    return { ...found, lover, other: ownOf(found.world, lover).lover! }
  }

  it('die together, the second one told by a ring', () => {
    const { world, impostor, lover, other } = inLove()
    expect(scan(world, impostor, badgeOf(lover))).toEqual({ kind: 'killed' })
    expect(ownOf(world, lover)).toMatchObject({ fate: 'fallen', rings: false })
    expect(ownOf(world, other)).toMatchObject({ fate: 'fallen', rings: true })
  })

  it('die together by a vote, and everyone knows', () => {
    const { world, guests, lover, other } = inLove()
    scan(world, guests[0]!, stationText(EMERGENCY))
    holdMeeting(world, lover)
    expect(ownOf(world, other)).toMatchObject({ fate: 'ghost', rings: true })
    expect(world.snapshotFor(guests[0]!).roster.find(({ id }) => id === other)?.dead).toBe(true)
  })
})
