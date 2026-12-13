import type { Building } from '../building/building'
import { locate, nearSpot, sameSpot, spots } from '../building/locate'
import type { Player } from '../core/player'
import type { Remark, Spot } from '../core/types'
import { isAccusation, type Meeting, QUICK_REMARKS, SPOTTED } from './meeting'
import type { RoundRecord } from './roundRecord'

export interface Floor {
  meeting: Meeting
  record: RoundRecord | null
  players: ReadonlyMap<string, Player>
  building: Building
}

export const postRemark = (
  { meeting, record, players, building }: Floor,
  player: Player,
  remark: Remark,
  about: string | null,
  spot?: Spot,
): void => {
  if (!QUICK_REMARKS.includes(remark)) return
  if (remark === 'noIdea') return void meeting.say({ from: player.id, remark, about: null }, !player.alive)
  if (!player.alive) return
  const named = about === null ? null : players.get(about)
  if (named === undefined || (named && (!named.alive || named.waiting || named === player))) return
  if (!named && remark !== 'alibi') return
  if (!SPOTTED.includes(remark)) {
    if (meeting.say({ from: player.id, remark, about: named!.id }, false) && isAccusation(remark))
      record?.accusation(player.id, remark, named!.id)
    return
  }
  if (remark === 'contradiction' && !spot) {
    if (meeting.say({ from: player.id, remark, about: named!.id }, false)) record?.contradiction(player.id, named!.role === 'impostor')
    return
  }
  const known = spot && spots(building).find((candidate) => sameSpot(candidate, spot))
  if (!known || !meeting.say({ from: player.id, remark, about: named?.id ?? null, spot: known }, false)) return
  // Until the meeting ends, everyone stands where they were when it was called.
  const real = locate(building, player)
  if (remark === 'alibi') record?.alibi(player.id, !!real && nearSpot(real, known))
  else record?.contradiction(player.id, named!.role === 'impostor')
}
