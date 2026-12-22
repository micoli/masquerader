import type { PlayerSummary, Title } from '../core/types'

export const TITLES: Title[] = [
  'worker',
  'detective',
  'witness',
  'reporter',
  'survivor',
  'marathon',
  'camper',
  'serialKiller',
  'saboteur',
  'sealKeeper',
  'oracle',
]

type Candidate = Omit<PlayerSummary, 'titles'>

const MIN_WITNESS_REMARKS = 2
const MIN_REPORTER_REMARKS = 3
const MIN_KEEPER_SEALS = 2
const MIN_ORACLE_PREDICTIONS = 2
const WITNESS_TIE_SECONDS = 1

const everyone = (players: Candidate[], qualifies: (player: Candidate) => boolean): string[] =>
  players.filter(qualifies).map(({ id }) => id)

// Everybody within the tolerance of the best value, the best being the highest or, for a delay, the lowest.
const bests = (players: Candidate[], value: (player: Candidate) => number, better: 'highest' | 'lowest', tolerance = 0): string[] => {
  if (!players.length) return []
  const values = players.map(value)
  const best = better === 'highest' ? Math.max(...values) : Math.min(...values)
  return players.filter((player) => Math.abs(value(player) - best) <= tolerance).map(({ id }) => id)
}

const named = (player: Candidate): number => player.votes - player.skips

const winners = (players: Candidate[]): Record<Title, string[]> => {
  const crewmates = players.filter(({ role }) => role === 'crewmate')
  const impostors = players.filter(({ role }) => role === 'impostor')
  const reliable = players.filter(({ remarks, trueRemarks }) => remarks >= MIN_WITNESS_REMARKS && trueRemarks === remarks)
  const reporters = players.filter(({ trueRemarks }) => trueRemarks >= MIN_REPORTER_REMARKS)
  const killers = impostors.filter(({ kills }) => kills > 0)
  const saboteurs = impostors.filter(({ sabotages }) => sabotages > 0)
  const keepers = players.filter(({ seals }) => seals >= MIN_KEEPER_SEALS)
  const oracles = players.filter(({ rightPredictions }) => rightPredictions >= MIN_ORACLE_PREDICTIONS)
  const walkers = players.filter(({ distance }) => distance > 0)
  const stayers = players.filter(({ fate }) => fate === 'survived')
  const anyoneLost = players.some(({ fate }) => fate !== 'survived')
  return {
    worker: everyone(crewmates, ({ totalSteps, steps }) => totalSteps > 0 && steps === totalSteps),
    detective: everyone(crewmates, (player) => named(player) > 0 && player.rightVotes === named(player)),
    witness: bests(reliable, ({ remarkDelay }) => remarkDelay ?? 0, 'lowest', WITNESS_TIE_SECONDS),
    reporter: bests(reporters, ({ trueRemarks }) => trueRemarks, 'highest'),
    survivor: anyoneLost ? everyone(players, ({ fate }) => fate === 'survived') : [],
    marathon: bests(walkers, ({ distance }) => distance, 'highest'),
    camper: stayers.length > 1 ? bests(stayers, ({ distance }) => distance, 'lowest') : [],
    serialKiller: bests(killers, ({ kills }) => kills, 'highest'),
    saboteur: bests(saboteurs, ({ sabotages }) => sabotages, 'highest'),
    sealKeeper: bests(keepers, ({ seals }) => seals, 'highest'),
    oracle: bests(oracles, ({ rightPredictions }) => rightPredictions, 'highest'),
  }
}

export const awardTitles = (players: Candidate[]): Map<string, Title[]> => {
  const titles = new Map<string, Title[]>()
  Object.entries(winners(players)).forEach(([title, ids]) =>
    ids.forEach((id) => titles.set(id, [...(titles.get(id) ?? []), title as Title])),
  )
  return titles
}
