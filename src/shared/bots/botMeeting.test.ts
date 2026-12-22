import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_BUILDING } from '../building/building'
import type { Player } from '../core/player'
import { DEFAULT_SETTINGS } from '../core/settings'
import type { Action } from '../core/types'
import { Meeting } from '../rules/meeting'
import { Bot } from './bot'
import { BotEyes } from './botEyes'
import { BotMeeting } from './botMeeting'
import type { BotPowers } from './botPowers'
import type { Thinker } from './botScene'

const roomName = Object.keys(DEFAULT_BUILDING.rooms)[0]!
const room = DEFAULT_BUILDING.rooms[roomName]!
const inside = { x: room.x + room.width / 2, y: room.y + room.height / 2 }

const player = (id: string, role: 'crewmate' | 'impostor' = 'crewmate'): Thinker =>
  ({ id, role, alive: true, waiting: false, vent: null, special: null, ...inside, brain: new Bot(() => 0.5) }) as unknown as Thinker

const setup = (players: Player[], meeting = new Meeting('ann', null, DEFAULT_SETTINGS)) => {
  const acts: { id: string; action: Action }[] = []
  const scene = {
    building: () => DEFAULT_BUILDING,
    players: () => players,
    difficulty: () => 'normal',
    random: () => 0.5,
    watches: () => true,
    act: (id: string, action: Action) => {
      acts.push({ id, action })
      if (action.kind === 'remark') meeting.say({ from: id, remark: action.remark, about: action.about, spot: action.spot }, false)
    },
  }
  const eyes = new BotEyes(scene as never)
  const powers = { read: vi.fn(), bet: vi.fn(), forge: vi.fn() } as unknown as BotPowers
  return { acts, meeting, talk: new BotMeeting(scene as never, eyes, powers) }
}

const said = (acts: { id: string; action: Action }[], id: string) =>
  acts.filter((act) => act.id === id && act.action.kind === 'remark').map((act) => act.action)

describe('bot meeting', () => {
  it('gives its alibi first, naming the room it was last seen in', () => {
    const ann = player('ann')
    ann.brain.trail.note('ann', { room: roomName }, 0)
    const { acts, meeting, talk } = setup([ann, player('bob')])
    talk.recall(undefined)
    talk.deliberate(meeting, 100)
    expect(said(acts, 'ann')).toEqual([{ kind: 'remark', remark: 'alibi', about: null, spot: { room: roomName } }])
  })

  it('names whoever it saw closest to the body when it has nothing else to say', () => {
    const ann = player('ann')
    ann.brain.sightings.set('bob', { ...inside, time: 0 })
    const { acts, meeting, talk } = setup([ann, player('bob')])
    talk.recall({ id: 'dan', ...inside })
    talk.deliberate(meeting, 100)
    expect(said(acts, 'ann')).toEqual([{ kind: 'remark', remark: 'nearBody', about: 'bob' }])
  })

  it('has an impostor cover itself with an alibi in a room', () => {
    const cat = player('cat', 'impostor')
    const { acts, meeting, talk } = setup([player('ann'), cat])
    talk.recall(undefined)
    talk.deliberate(meeting, 100)
    const [first] = said(acts, 'cat')
    expect(first).toMatchObject({ kind: 'remark', remark: 'alibi' })
    expect(first && 'spot' in first && first.spot).toHaveProperty('room')
  })

  it('does not have an impostor pile on a player someone defended', () => {
    const cat = player('cat', 'impostor')
    const { acts, meeting, talk } = setup([player('ann'), player('bob'), cat])
    meeting.say({ from: 'dan', remark: 'doubt', about: 'ann' }, false)
    talk.recall(undefined)
    talk.deliberate(meeting, 100)
    talk.deliberate(meeting, 100)
    expect(said(acts, 'cat')).toContainEqual({ kind: 'remark', remark: 'suspect', about: 'bob' })
  })

  it('votes for the player it caught in the act', () => {
    const ann = player('ann')
    ann.brain.suspicion.witness('bob', 'sawKill')
    const voting = new Meeting('ann', null, { ...DEFAULT_SETTINGS, discussionSeconds: 0 })
    const { meeting, talk } = setup([ann, player('bob')], voting)
    talk.recall(undefined)
    talk.deliberate(meeting, 100)
    talk.deliberate(meeting, 100)
    expect(meeting.viewFor('ann', false).ownVote).toBe('bob')
  })

  it('forgets the sightings of a meeting once it is adjourned', () => {
    const ann = player('ann')
    ann.brain.sightings.set('bob', { ...inside, time: 0 })
    const { talk } = setup([ann, player('bob')])
    talk.adjourn()
    expect(ann.brain.sightings.size).toBe(0)
  })
})
