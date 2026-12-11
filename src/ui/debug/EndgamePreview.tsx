import { READY_MADE_OUTFITS } from '../../shared/core/outfit'
import { useState } from 'react'
import type { HostControls } from '../../net/session'
import { BOT_NAMES, COLORS } from '../../shared/core/identity'
import { DEFAULT_SETTINGS } from '../../shared/core/settings'
import type { Action, BuildingVoteView, Fate, PlayerInfo, PlayerSummary, Role, RoundSummary, Snapshot, VictoryCause } from '../../shared/core/types'
import { EndScreen } from '../end/EndScreen'

export const ENDGAME_SCENARIOS = ['tasks', 'ejection', 'desertion', 'parity', 'boiler', 'impostor'] as const

type Scenario = (typeof ENDGAME_SCENARIOS)[number]

interface Outcome {
  cause: VictoryCause
  winner: Role
  progress: number
  duration: number
  fates: Record<string, [Fate, number, string?]>
}

const SELF = 'self'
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

const playerSummary = (id: string, index: number, outcome: Outcome, impostors: string[]): PlayerSummary => {
  const [fate, survival, killer] = outcome.fates[id] ?? ['survived', outcome.duration]
  const impostor = impostors.includes(id)
  const role: Role = impostor ? 'impostor' : 'crewmate'
  const totalSteps = impostor ? 0 : 6
  return {
    id,
    name: NAMES[id],
    color: COLORS[(index + 8) % COLORS.length],
    outfit: READY_MADE_OUTFITS[NAMES[id]] ?? READY_MADE_OUTFITS.Arlequin,
    bot: id !== SELF,
    role,
    fate,
    killer: killer ?? null,
    survival,
    distance: 180 + index * 47.3,
    steps: impostor ? 0 : Math.min(totalSteps, Math.round(outcome.progress * totalSteps) + (index % 2)),
    totalSteps,
    kills: Object.values(outcome.fates).filter(([, , by]) => by === id).length,
    sabotages: impostor ? 1 + (index % 3) : 0,
    vents: impostor ? 2 + index : 0,
    meetings: index % 3,
    votes: 2,
    rightVotes: impostor ? 0 : index % 3,
    falseAlibis: impostor ? 1 + (index % 2) : 0,
    rightContradictions: impostor ? 0 : index % 2,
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
    .map(({ id, name, color, outfit, bot, fate }): PlayerInfo => ({ id, name, color, outfit, bot, connected: true, waiting: false, dead: fate !== 'survived' })),
  players: [],
  bodies: [],
  role: summary.players.find((player) => player.id === SELF)!.role,
  alive: true,
  spectating: false,
  partners: [],
  actions: { kill: null, killCooldown: 0, report: false, emergency: false, use: null, repair: false, vent: false, sabotage: false, sabotageCooldown: 0, doors: false, doorsCooldown: 0 },
  tasks: [],
  progress: summary.progress,
  sight: 0,
  sabotage: null,
  doors: null,
  vent: null,
  meeting: null,
  winner,
  roles: Object.fromEntries(summary.players.map((player) => [player.id, player.role])),
  summary,
})

const IDLE_CONTROLS: HostControls = { start: () => {}, backToLobby: () => {}, addBot: () => {}, removeBot: () => {}, configure: () => {} }

export const EndgamePreview = ({ name }: { name: string }) => {
  const scenario = ENDGAME_SCENARIOS.find((candidate) => candidate === name) ?? 'tasks'
  const [host, setHost] = useState(true)
  const [buildingVote, setBuildingVote] = useState<BuildingVoteView | null>(null)
  const { winner, summary } = summaryFor(scenario)

  const act = (action: Action) => {
    if (action.kind === 'proposeBuilding') setBuildingVote({ building: action.id, proposer: SELF, seconds: 15, agree: 1, against: 0, ownVote: true })
    if (action.kind === 'voteBuilding') setBuildingVote(null)
  }

  return (
    <main className="fullscreen minigame-gallery">
      <nav>
        {ENDGAME_SCENARIOS.map((candidate) => (
          <a key={candidate} href={`?endgame=${candidate}`} aria-current={candidate === scenario ? 'page' : undefined}>
            {candidate}
          </a>
        ))}
        <button onClick={() => setHost((current) => !current)}>{host ? 'host' : 'guest'}</button>
      </nav>
      <div className="minigame-stage screen">
        <EndScreen key={scenario} snapshot={snapshotFor(summary, winner, buildingVote)} winner={winner} summary={summary} controls={host ? IDLE_CONTROLS : undefined} onAct={act} />
      </div>
    </main>
  )
}
