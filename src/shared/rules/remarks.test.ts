import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_BUILDING } from '../building/building'
import type { Player } from '../core/player'
import { DEFAULT_SETTINGS } from '../core/settings'
import { Meeting } from './meeting'
import { type Floor, postRemark } from './remarks'
import type { RoundRecord } from './roundRecord'

const player = (id: string, changes: Partial<Player> = {}): Player =>
  ({ id, x: DEFAULT_BUILDING.spawn.x, y: DEFAULT_BUILDING.spawn.y, alive: true, waiting: false, role: 'crewmate', ...changes }) as Player

const floorOf = (...players: Player[]) => {
  const record = { accusation: vi.fn(), alibi: vi.fn(), contradiction: vi.fn() }
  const meeting = new Meeting('ann', null, DEFAULT_SETTINGS)
  const floor: Floor = {
    meeting,
    record: record as unknown as RoundRecord,
    players: new Map(players.map((p) => [p.id, p])),
    building: DEFAULT_BUILDING,
  }
  return { floor, meeting, record }
}

const ann = player('ann')
const bob = player('bob', { role: 'impostor' })

describe('postRemark', () => {
  it('scores an accusation of a living player', () => {
    const { floor, record } = floorOf(ann, bob)
    postRemark(floor, ann, 'sawKill', 'bob')
    expect(record.accusation).toHaveBeenCalledWith('ann', 'sawKill', 'bob')
  })

  it('refuses to name oneself, a ghost or an unknown player', () => {
    const ghost = player('dan', { alive: false })
    const { floor, record } = floorOf(ann, bob, ghost)
    postRemark(floor, ann, 'suspect', 'ann')
    postRemark(floor, ann, 'suspect', 'dan')
    postRemark(floor, ann, 'suspect', 'nobody')
    postRemark(floor, ann, 'suspect', null)
    expect(record.accusation).not.toHaveBeenCalled()
    expect(floor.meeting.viewFor('ann', false).said).toEqual([])
  })

  it('lets a ghost say it has no idea but nothing else', () => {
    const ghost = player('dan', { alive: false })
    const { floor, meeting } = floorOf(ann, bob, ghost)
    postRemark(floor, ghost, 'suspect', 'bob')
    expect(meeting.viewFor('dan', true).said).toEqual([])
    postRemark(floor, ghost, 'noIdea', null)
    expect(meeting.viewFor('dan', true).said).toHaveLength(1)
  })

  it('rates a contradiction without a spot by the role of the accused', () => {
    const { floor, record } = floorOf(ann, bob)
    postRemark(floor, ann, 'contradiction', 'bob')
    expect(record.contradiction).toHaveBeenCalledWith('ann', true)
  })

  it('rates an alibi by where the speaker really stands', () => {
    const { floor, record } = floorOf(ann, bob)
    postRemark(floor, ann, 'alibi', null, { room: 'nowhere' })
    expect(record.alibi).not.toHaveBeenCalled()
  })

  it('ignores a remark that is not a quick remark', () => {
    const { floor, record } = floorOf(ann, bob)
    postRemark(floor, ann, 'bogus' as never, 'bob')
    expect(record.accusation).not.toHaveBeenCalled()
  })
})
