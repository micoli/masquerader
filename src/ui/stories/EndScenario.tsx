import { useState } from 'react'
import type { HostControls } from '../../net/session'
import { BOT_NAMES, COLORS } from '../../shared/core/identity'
import { READY_MADE_OUTFITS } from '../../shared/core/outfit'
import { DEFAULT_SETTINGS } from '../../shared/core/settings'
import type {
  Action,
  BuildingVoteView,
  Fate,
  PlayerInfo,
  PlayerSummary,
  Role,
  RoundSummary,
  Snapshot,
  Title,
  VictoryCause,
} from '../../shared/core/types'
import { EndScreen } from '../end/EndScreen'
import { SELF } from './players'

export type Scenario = 'tasks' | 'ejection' | 'desertion' | 'parity' | 'boiler' | 'impostor'

interface Outcome {
  cause: VictoryCause
  winner: Role
  progress: number
  duration: number
  fates: Record<string, [Fate, number, string?]>
}

const IMPOSTORS = ['bot-2', 'bot-5']
const IDS = [SELF, ...BOT_NAMES.slice(0, 7).map((_, i) => `bot-${i + 1}`)]
const NAMES: Record<string, string> = Object.fromEntries(IDS.map((id, i) => [id, i ? BOT_NAMES[i - 1] : 'P1']))

const OUTCOMES: Record<Exclude<Scenario, 'impostor'>, Outcome> = {
  tasks: {
    cause: 'tasks',
    winner: 'crewmate',
    progress: 1,
    duration: 412,
    fates: { 'bot-6': ['killed', 140, 'bot-2'], 'bot-3': ['deserted', 230] },
  },
  ejection: {
    cause: 'ejection',
    winner: 'crewmate',
    progress: 0.64,
    duration: 538,
    fates: { 'bot-2': ['ejected', 260], 'bot-5': ['ejected', 501], 'bot-6': ['killed', 96, 'bot-5'], 'bot-4': ['killed', 330, 'bot-2'] },
  },
  desertion: {
    cause: 'desertion',
    winner: 'crewmate',
    progress: 0.48,
    duration: 377,
    fates: { 'bot-2': ['ejected', 190], 'bot-5': ['deserted', 377], 'bot-1': ['killed', 88, 'bot-5'] },
  },
  parity: {
    cause: 'parity',
    winner: 'impostor',
    progress: 0.71,
    duration: 603,
    fates: {
      'bot-1': ['killed', 120, 'bot-2'],
      'bot-3': ['killed', 402, 'bot-5'],
      'bot-6': ['ejected', 280],
      'bot-7': ['killed', 603, 'bot-2'],
    },
  },
  boiler: {
    cause: 'boiler',
    winner: 'impostor',
    progress: 0.55,
    duration: 344,
    fates: { 'bot-6': ['killed', 150, 'bot-5'] },
  },
}

// Seen by the impostor, the player plays the part of bot-2.
const asImpostor = (id: string) => (id === 'bot-2' ? SELF : id === SELF ? 'bot-2' : id)

const playedBy = (outcome: Outcome): Outcome => ({
  ...outcome,
  fates: Object.fromEntries(
    Object.entries(outcome.fates).map(([id, [fate, survival, killer]]) => [asImpostor(id), [fate, survival, killer && asImpostor(killer)]]),
  ),
})

const TITLES_OF: Title[][] = [
  ['worker', 'detective'],
  ['witness', 'worker'],
  ['reporter', 'survivor'],
  [],
  ['serialKiller', 'worker'],
  ['saboteur', 'marathon'],
]

const playerSummary = (id: string, index: number, outcome: Outcome, impostors: string[]): PlayerSummary => {
  const [fate, survival, killer] = outcome.fates[id] ?? ['survived', outcome.duration]
  const impostor = impostors.includes(id)
  const role: Role = impostor ? 'impostor' : 'crewmate'
  const totalSteps = impostor ? 0 : 6
  const steps = impostor ? 0 : Math.min(totalSteps, Math.round(outcome.progress * totalSteps) + (index % 2))
  return {
    id,
    name: NAMES[id],
    color: COLORS[(index + 8) % COLORS.length],
    outfit: READY_MADE_OUTFITS[NAMES[id]] ?? READY_MADE_OUTFITS.Arlequin,
    bot: id !== SELF,
    role,
    special: null,
    lover: null,
    uses: 0,
    seals: 0,
    cures: 0,
    won: role === outcome.winner,
    fate,
    killer: killer ?? null,
    survival,
    distance: 180 + index * 47.3,
    steps,
    totalSteps,
    score: impostor ? 30 + index * 5 : 40 + steps * 8,
    scoreLines: impostor ? { kills: 20, sabotages: 5, vents: 4 } : { tasks: steps * 6, votes: 8, reports: 6, exposures: 2 },
    reports: index % 2,
    kills: Object.values(outcome.fates).filter(([, , by]) => by === id).length,
    sabotages: impostor ? 1 + (index % 3) : 0,
    vents: impostor ? 2 + index : 0,
    meetings: index % 3,
    votes: 2,
    skips: index % 2,
    rightVotes: impostor ? 0 : index % 3,
    falseAlibis: impostor ? 1 + (index % 2) : 0,
    rightContradictions: impostor ? 0 : index % 2,
    remarks: 2 + (index % 3),
    trueRemarks: 2,
    remarkDelay: 3 + index,
    rightPredictions: fate === 'killed' ? 2 : 0,
    titles: [...(TITLES_OF[index] ?? []), ...(fate === 'killed' ? (['oracle'] as const) : [])],
  }
}

const summaryFor = (scenario: Scenario): { winner: Role; summary: RoundSummary } => {
  const selfImpostor = scenario === 'impostor'
  const outcome = selfImpostor ? playedBy(OUTCOMES.parity) : OUTCOMES[scenario]
  const impostors = selfImpostor ? IMPOSTORS.map(asImpostor) : IMPOSTORS
  return {
    winner: outcome.winner,
    summary: {
      cause: outcome.cause,
      duration: outcome.duration,
      progress: outcome.progress,
      players: IDS.map((id, index) => playerSummary(id, index, outcome, impostors)),
    },
  }
}

const snapshotFor = (summary: RoundSummary, winner: Role, buildingVote: BuildingVoteView | null): Snapshot => ({
  phase: 'ended',
  building: 'manor',
  buildingVote,
  selfId: SELF,
  successor: null,
  settings: DEFAULT_SETTINGS,
  roster: summary.players
    .filter((player) => player.fate !== 'deserted')
    .map(
      ({ id, name, color, outfit, bot, fate }): PlayerInfo => ({
        id,
        name,
        color,
        outfit,
        bot,
        connected: true,
        waiting: false,
        dead: fate !== 'survived',
      }),
    ),
  identityChanges: [],
  players: [],
  bodies: [],
  role: summary.players.find((player) => player.id === SELF)!.role,
  special: null,
  lover: null,
  notebook: [],
  trail: [],
  disruptions: 0,
  alive: true,
  spectating: false,
  partners: [],
  actions: {
    kill: null,
    killCooldown: 0,
    report: false,
    emergency: false,
    use: null,
    repair: false,
    seal: false,
    pulse: false,
    free: null,
    vent: false,
    screen: false,
    sabotage: false,
    sabotageCooldown: 0,
    doors: false,
    doorsCooldown: 0,
    power: null,
  },
  tasks: [],
  progress: summary.progress,
  monsters: [],
  terror: null,
  condition: 'healthy',
  seized: false,
  cocooned: false,
  resin: [],
  corroded: [],
  sight: 0,
  sabotage: null,
  doors: null,
  vent: null,
  surveillance: null,
  clock: 0,
  watched: [],
  following: null,
  viewpoint: null,
  predictions: null,
  ghostChat: null,
  meeting: null,
  winner,
  roles: Object.fromEntries(summary.players.map((player) => [player.id, player.role])),
  specials: null,
  summary,
})

const IDLE_CONTROLS: HostControls = { start: () => {}, backToLobby: () => {}, addBot: () => {}, removeBot: () => {}, configure: () => {} }

export const EndScenario = ({ scenario, host }: { scenario: Scenario; host: boolean }) => {
  const [buildingVote, setBuildingVote] = useState<BuildingVoteView | null>(null)
  const { winner, summary } = summaryFor(scenario)

  const act = (action: Action) => {
    if (action.kind === 'proposeBuilding')
      setBuildingVote({ building: action.id, proposer: SELF, seconds: 15, agree: 1, against: 0, ownVote: true })
    if (action.kind === 'voteBuilding') setBuildingVote(null)
  }

  return (
    <EndScreen
      key={scenario}
      snapshot={snapshotFor(summary, winner, buildingVote)}
      winner={winner}
      summary={summary}
      controls={host ? IDLE_CONTROLS : undefined}
      onAct={act}
    />
  )
}
