import { locate } from '../building/locate'
import type { Player } from '../core/player'
import type { BotDifficulty, Dread } from '../core/settings'
import type { Remark, Role, RoundSummary, Spot, VictoryCause } from '../core/types'
import { World } from '../core/world'
import { noChances, SPECIAL_ROLES } from '../roles/roles'
import type { Meeting } from '../rules/meeting'

const STEP = 1 / 30
const MAX_SECONDS = 900

export interface GameSetup {
  difficulty: BotDifficulty
  seed: number
  bots: number
  impostors: number
  // Every special role and the lovers are drawn for sure.
  specials?: boolean
  // A building of another universe, and how hard its monsters play.
  building?: string
  dread?: Dread
}

export interface SpokenRemark {
  from: string
  remark: Remark
  about: string | null
  spot?: Spot
}

export interface MeetingRecord {
  time: number
  caller: string
  body: string | null
  // Where every living player stood when the meeting was called.
  truth: Record<string, Spot | null>
  // Players a power kept from speaking.
  muted?: string[]
  remarks: SpokenRemark[]
  votes: Record<string, string | null>
  ejected: string | null
}

export interface GameRecord {
  setup: GameSetup
  roles: Record<string, Role>
  meetings: MeetingRecord[]
  winner: Role | null
  cause: VictoryCause | null
  duration: number
}

// What a simulation reads of the world, beyond what any player could see.
interface Insight {
  players: Map<string, Player>
  meeting: Meeting | null
  winner: Role | null
  summary: RoundSummary | null
}

export const seeded = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647

// Plays a whole round between bots only, recording each meeting against what really happened.
export const simulate = (setup: GameSetup): GameRecord => {
  const world = new World(seeded(setup.seed))
  for (let i = 0; i < setup.bots; i++) world.addBot()
  world.configure({ botDifficulty: setup.difficulty, impostors: setup.impostors, discussionSeconds: 15, votingSeconds: 60 })
  if (setup.specials) {
    const roles = Object.fromEntries(SPECIAL_ROLES.map((role) => [role, 100]))
    world.configure({ roles: { ...noChances(), ...roles }, loversChance: 100 })
  }
  if (setup.building) (world as unknown as { changeBuilding: (id: string) => void }).changeBuilding(setup.building)
  if (setup.dread) world.configure({ dread: setup.dread })
  world.start()
  const insight = world as unknown as Insight
  const roles = Object.fromEntries([...insight.players.values()].map((p) => [p.id, p.role!]))
  const meetings: MeetingRecord[] = []
  let time = 0
  const step = () => {
    world.step(STEP)
    time += STEP
  }
  while (world.phase !== 'ended' && time < MAX_SECONDS) {
    step()
    const meeting = insight.meeting
    if (world.phase !== 'meeting' || !meeting) continue
    const truth = Object.fromEntries([...insight.players.values()].filter((p) => p.alive).map((p) => [p.id, locate(world.building, p)]))
    const called = time
    while (world.phase === 'meeting') step()
    meetings.push({
      time: called,
      caller: meeting.caller,
      body: meeting.body,
      truth,
      muted: [...meeting.muted],
      remarks: meeting
        .remarksSince(0)
        .filter((said) => !said.dead)
        .map(({ from, remark, about, spot }) => (spot ? { from, remark, about, spot } : { from, remark, about })),
      votes: meeting.result?.votes ?? {},
      ejected: meeting.result?.ejected ?? null,
    })
  }
  return {
    setup,
    roles,
    meetings,
    winner: world.phase === 'ended' ? insight.winner : null,
    cause: world.phase === 'ended' ? (insight.summary?.cause ?? null) : null,
    duration: time,
  }
}
