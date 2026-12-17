import { nearSpot } from '../building/locate'
import type { GameRecord, MeetingRecord } from './simulate'

export const MAX_REMARKS = 3

export type Counts = Record<string, number>

export interface Verdict {
  violations: string[]
  counts: Counts
}

// What a bot must never do, and how often its testimony matches what really happened.
export const inspect = (game: GameRecord): Verdict => {
  const violations: string[] = []
  const counts: Counts = {}
  const count = (key: string) => (counts[key] = (counts[key] ?? 0) + 1)
  const role = (id: string | null) => (id ? game.roles[id] : undefined)
  if (!game.winner) violations.push(`the round did not end within ${Math.round(game.duration)} s`)

  game.meetings.forEach((meeting) => {
    const at = `meeting at ${Math.round(meeting.time)} s`
    const flag = (problem: string) => violations.push(`${at}: ${problem}`)
    checkSpeech(meeting, flag)
    meeting.remarks.forEach(({ from, remark, about, spot }) => {
      const impostor = role(from) === 'impostor'
      if (remark === 'alibi') {
        const real = meeting.truth[from]
        const truthful = !real || nearSpot(real, spot!)
        count(impostor ? 'impostorAlibis' : 'crewAlibis')
        if (!truthful) count(impostor ? 'impostorFalseAlibis' : 'crewFalseAlibis')
        if (!truthful && !impostor) flag(`${from}, a crewmate, lied about where it was`)
        if (!about || impostor) return
        const companion = meeting.truth[about]
        count('crewCompanions')
        if (!companion || !nearSpot(companion, spot!)) count('crewFalseCompanions')
        return
      }
      if (impostor && role(about) === 'impostor') flag(`${from} gave away its accomplice ${about}`)
      if (remark !== 'contradiction' || impostor) return
      count('crewContradictions')
      if (role(about) === 'crewmate') count('crewFalseContradictions')
    })
    Object.entries(meeting.votes).forEach(([voter, target]) => {
      if (voter === target) flag(`${voter} voted for itself`)
      if (role(voter) === 'impostor' && role(target) === 'impostor') flag(`${voter} voted against its accomplice ${target}`)
      if (role(voter) === 'crewmate') count(`crewVotesFor${target ? (role(target) === 'impostor' ? 'Impostor' : 'Crewmate') : 'Nobody'}`)
    })
    count(`ejected${meeting.ejected ? (role(meeting.ejected) === 'impostor' ? 'Impostor' : 'Crewmate') : 'Nobody'}`)
  })
  count(`${game.winner ?? 'nobody'}Wins`)
  return { violations, counts }
}

// Every voter has its say first, and nobody talks endlessly.
const checkSpeech = (meeting: MeetingRecord, flag: (problem: string) => void) => {
  const spoken = (id: string) => meeting.remarks.filter((remark) => remark.from === id).length
  Object.keys(meeting.votes).forEach((voter) => !spoken(voter) && !meeting.muted?.includes(voter) && flag(`${voter} voted without a word`))
  Object.keys(meeting.truth).forEach((id) => spoken(id) > MAX_REMARKS && flag(`${id} made ${spoken(id)} remarks`))
}

export const tally = (verdicts: Verdict[]): Counts =>
  verdicts.reduce<Counts>((sum, { counts }) => {
    Object.entries(counts).forEach(([key, value]) => (sum[key] = (sum[key] ?? 0) + value))
    return sum
  }, {})

export const rate = (counts: Counts, part: string, whole: string): number => (counts[whole] ? (counts[part] ?? 0) / counts[whole] : 0)
