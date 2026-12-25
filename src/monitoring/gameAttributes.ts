import type { PlayerSummary, Snapshot } from '../shared/core/types'

export type Attributes = Record<string, string | number | boolean>

export const playersBucket = (count: number): string => {
  if (count < 4) return '1-3'
  if (count <= 5) return '4-5'
  return count <= 7 ? '6-7' : '8-10'
}

export const device = (): string => (matchMedia('(pointer: coarse)').matches ? 'touch' : 'desktop')

const seated = (snapshot: Snapshot) => snapshot.roster.filter((player) => !player.waiting)

export const gameAttributes = (snapshot: Snapshot, hosting: boolean): Record<string, string> => ({
  role: hosting ? 'host' : 'guest',
  building: snapshot.building,
  phase: snapshot.phase,
  players: playersBucket(seated(snapshot).length),
})

export const roundAttributes = (snapshot: Snapshot, migrated: boolean): Attributes => {
  const players = seated(snapshot)
  const bots = players.filter((player) => player.bot).length
  return {
    building: snapshot.building,
    players: playersBucket(players.length),
    humans: players.length - bots,
    bots,
    impostors: snapshot.settings.impostors,
    botDifficulty: snapshot.settings.botDifficulty,
    taskCount: snapshot.settings.taskCount,
    killCooldown: snapshot.settings.killCooldown,
    migrated,
  }
}

export const endAttributes = (snapshot: Snapshot): Attributes => {
  const summary = snapshot.summary
  if (!summary) return { winner: snapshot.winner ?? 'none' }
  const total = (count: (player: PlayerSummary) => number) => summary.players.reduce((sum, player) => sum + count(player), 0)
  const round = {
    winner: snapshot.winner ?? 'none',
    cause: summary.cause,
    durationSeconds: Math.round(summary.duration),
    progress: summary.progress,
  }
  // A host without a place is not told who did what.
  if (!summary.players.length) return round
  return {
    ...round,
    kills: total((player) => player.kills),
    sabotages: total((player) => player.sabotages),
    vents: total((player) => player.vents),
    meetings: total((player) => player.meetings),
  }
}
