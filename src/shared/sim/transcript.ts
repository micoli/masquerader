import type { Spot } from '../core/types'
import type { GameRecord } from './simulate'

const place = (spot: Spot | null | undefined) => (!spot ? '?' : 'room' in spot ? spot.room : spot.between.join('/'))

// A readable account of a simulated round, roles revealed.
export const transcript = (game: GameRecord): string => {
  const { difficulty, seed, bots, impostors } = game.setup
  const who = (id: string | null) => (id ? `${id}${game.roles[id] === 'impostor' ? '(I)' : ''}` : 'nobody')
  const lines = [`${difficulty}, seed ${seed}, ${bots} bots, ${impostors} impostor(s)`]
  game.meetings.forEach((meeting) => {
    lines.push(`  meeting at ${Math.round(meeting.time)} s, called by ${who(meeting.caller)}, body ${who(meeting.body)}`)
    meeting.remarks.forEach(({ from, remark, about, spot }) => {
      const real = remark === 'alibi' ? ` (really ${place(meeting.truth[from])})` : ''
      lines.push(`    ${who(from)}: ${remark}${about ? ` ${who(about)}` : ''}${spot ? ` in ${place(spot)}` : ''}${real}`)
    })
    const votes = Object.entries(meeting.votes).map(([voter, target]) => `${voter}→${target ?? 'skip'}`)
    lines.push(`    votes ${votes.join(' ')}, ejected ${who(meeting.ejected)}`)
  })
  lines.push(`  ${game.winner ? `${game.winner}s win by ${game.cause}` : 'no winner'} after ${Math.round(game.duration)} s`)
  return lines.join('\n')
}
