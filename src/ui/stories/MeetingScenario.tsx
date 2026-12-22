import { useEffect, useState } from 'react'
import { BUILDINGS } from '../../shared/building/building'
import { spots } from '../../shared/building/locate'
import { BOT_NAMES, COLORS } from '../../shared/core/identity'
import { DEFAULT_SETTINGS } from '../../shared/core/settings'
import type { Action, PlayerInfo, Prediction } from '../../shared/core/types'
import { Meeting, type Voter } from '../../shared/rules/meeting'
import { MeetingPanel } from '../meeting/MeetingPanel'
import { player, SELF } from './players'

export type Scenario = 'discussion' | 'voting' | 'result' | 'ghost'

const CALLER = 'bot-1'
const IMPOSTOR = 'bot-2'
const VICTIM = 'bot-6'
const TICK_MS = 100

const rosterFor = (scenario: Scenario): PlayerInfo[] => [
  player(SELF, 'P1', COLORS[8], scenario === 'ghost'),
  ...BOT_NAMES.slice(0, 6).map((name, i) => player(`bot-${i + 1}`, name, COLORS[i], `bot-${i + 1}` === VICTIM)),
]

const BUILDING = Object.values(BUILDINGS)[0]!
const SPOTS = spots(BUILDING)

const votersOf = (roster: PlayerInfo[]): Voter[] => roster.map(({ id, dead }) => ({ id, alive: !dead, connected: true, bot: id !== SELF }))

const roleOf = (id: string) => (id === IMPOSTOR ? 'impostor' : 'crewmate')

const createMeeting = (scenario: Scenario, roster: PlayerInfo[]): Meeting => {
  const discussing = scenario === 'discussion' || scenario === 'ghost'
  const meeting = new Meeting(CALLER, VICTIM, { ...DEFAULT_SETTINGS, discussionSeconds: discussing ? 60 : 0, votingSeconds: 180 })
  meeting.say({ from: CALLER, text: 'Corps trouvé dans la cuisine !' }, false)
  meeting.say({ from: 'bot-3', remark: 'sawKill', about: IMPOSTOR }, false)
  meeting.say({ from: 'bot-4', remark: 'suspect', about: IMPOSTOR }, false)
  meeting.say({ from: IMPOSTOR, remark: 'nearBody', about: 'bot-3' }, false)
  meeting.say({ from: IMPOSTOR, remark: 'alibi', about: null, spot: { room: 'library' } }, false)
  meeting.say({ from: 'bot-4', remark: 'contradiction', about: IMPOSTOR, spot: { room: 'kitchen' } }, false)
  meeting.say({ from: VICTIM, text: 'Il était juste derrière moi…' }, true)
  if (discussing) return meeting
  ;[CALLER, 'bot-3', 'bot-4'].forEach((id) => meeting.vote(id, IMPOSTOR))
  meeting.vote(IMPOSTOR, 'bot-3')
  if (scenario !== 'result') return meeting
  meeting.vote('bot-5', null)
  meeting.vote(SELF, IMPOSTOR)
  meeting.step(0, votersOf(roster), roleOf)
  return meeting
}

export const MeetingScenario = ({ scenario }: { scenario: Scenario }) => {
  const [roster] = useState(() => rosterFor(scenario))
  const [meeting, setMeeting] = useState(() => createMeeting(scenario, roster))
  const [round, setRound] = useState(0)
  const [, setTick] = useState(0)
  const [prediction, setPrediction] = useState<Prediction>({})
  const ghost = roster[0].dead

  useEffect(() => {
    const timer = setInterval(() => {
      // Starts over once the meeting is done, so that the preview never ends.
      if (meeting.step(TICK_MS / 1000, votersOf(roster), roleOf)) {
        setMeeting(createMeeting(scenario, roster))
        setRound((count) => count + 1)
      }
      setTick((count) => count + 1)
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [meeting, roster, scenario])

  const act = (action: Action) => {
    if (action.kind === 'vote') meeting.vote(SELF, action.target)
    if (action.kind === 'skipDiscussion') meeting.skipDiscussion(SELF)
    if (action.kind === 'predict') setPrediction({ [action.about]: action.target })
    if (action.kind === 'chat') meeting.say({ from: SELF, text: action.text }, ghost)
    if (action.kind === 'remark') meeting.say({ from: SELF, remark: action.remark, about: action.about, spot: action.spot }, ghost)
    setTick((count) => count + 1)
  }

  return (
    <MeetingPanel
      key={round}
      roster={roster}
      selfId={SELF}
      alive={!ghost}
      meeting={meeting.viewFor(SELF, ghost)}
      active
      collapsible
      building={BUILDING}
      spots={SPOTS}
      here={SPOTS[0]!}
      special={null}
      power={null}
      predictions={ghost ? { [SELF]: prediction } : null}
      onAct={act}
    />
  )
}
