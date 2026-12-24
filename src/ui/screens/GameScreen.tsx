import { useCallback, useEffect, useRef, useState } from 'react'
import { ignoreHeldKeys, readKeyboard } from '../../game/input'
import { GameRenderer } from '../../game/renderer'
import { useI18n } from '../../i18n/language'
import { isRealState } from '../../net/gameModes'
import type { Session, SessionState } from '../../net/session'
import { BUILDINGS, type Building } from '../../shared/building/building'
import { locate, spots } from '../../shared/building/locate'
import type { Action, Point, Snapshot, Spot, TaskKind } from '../../shared/core/types'
import type { LessonId } from '../../shared/tutorial/lesson'
import { useCues } from '../audio/useCues'
import { useFootsteps } from '../audio/useFootsteps'
import { useMusic } from '../audio/useMusic'
import { useVoiceDucking } from '../audio/useVoiceDucking'
import type { VoiceChat } from '../audio/voiceChat'
import { savePlayerName } from '../common/storage'
import { usePreparedPortraits } from '../common/usePreparedPortraits'
import { EndScreen } from '../end/EndScreen'
import { FollowBar } from '../ghost/FollowBar'
import { GhostPanel } from '../ghost/GhostPanel'
import { ActionButtons } from '../hud/ActionButtons'
import { CarryingBadge } from '../hud/CarryingBadge'
import { DeathFlash } from '../hud/DeathFlash'
import { HostBar } from '../hud/HostBar'
import { IdentityNotice } from '../hud/IdentityNotice'
import { Notebook } from '../hud/Notebook'
import { Notice } from '../hud/Notice'
import { RoleBanner } from '../hud/RoleBanner'
import { RoomBadge } from '../hud/RoomBadge'
import { Roster } from '../hud/Roster'
import { SabotageAlert } from '../hud/SabotageAlert'
import { TaskList } from '../hud/TaskList'
import { TerrorGauge } from '../hud/TerrorGauge'
import { TouchPad } from '../hud/TouchPad'
import { LobbyPanel } from '../lobby/LobbyPanel'
import { MeetingPanel } from '../meeting/MeetingPanel'
import { TopMenu } from '../menu/TopMenu'
import { outfitIn } from '../outfit/OutfitButton'
import { RoleReveal } from '../roles/RoleReveal'
import { useRoleReveal } from '../roles/useRoleReveal'
import { SurveillanceModal } from '../surveillance/SurveillanceModal'
import { RepairModal } from '../tasks/RepairModal'
import { TaskModal } from '../tasks/TaskModal'
import { taskLabel } from '../tasks/taskLabel'
import { useVoiceChat } from '../voice/useVoiceChat'
import { useVoiceRoute } from '../voice/useVoiceRoute'
import { VoicePanel } from '../voice/VoicePanel'
import { sameSessionState } from './sameInterface'

const isPhone = () => window.matchMedia('(pointer: coarse), (max-width: 600px)').matches

const INPUT_MS = 50
const REPAIR = 'repair'
const SURVEILLANCE = 'surveillance'
const STILL: Point = { x: 0, y: 0 }

interface Props {
  session: Session
  voice?: VoiceChat
  code: string
  rejoin?: string
  active: boolean
  shareable?: boolean
  // Where the tutorial sends the player.
  goal?: Point | null
  onTutorial?: (lesson: LessonId) => void
  onQuit?: () => void
  onFocus?: () => void
}

const spotsCache = new WeakMap<Building, Spot[]>()

const spotsOf = (snapshot: Snapshot) => {
  const building = BUILDINGS[snapshot.building]
  if (!building) return []
  const known = spotsCache.get(building)
  if (known) return known
  const found = spots(building)
  spotsCache.set(building, found)
  return found
}

const hereOf = (snapshot: Snapshot) => {
  const building = BUILDINGS[snapshot.building]
  const self = snapshot.players.find((player) => player.id === snapshot.selfId)
  return building && self ? locate(building, self) : null
}

export const GameScreen = ({ session, voice, code, rejoin, active, shareable, goal, onTutorial, onQuit, onFocus }: Props) => {
  const { t } = useI18n()
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<GameRenderer | null>(null)
  const activeRef = useRef(active)
  const stickRef = useRef(STILL)
  // A stick held when a station window opens does not count until it is released.
  const stickIgnoredRef = useRef(false)
  const windowOpenRef = useRef(false)
  const [state, setState] = useState<SessionState>({
    snapshot: null,
    error: null,
  })
  const label = useCallback((kind: TaskKind, step: number) => taskLabel(t, kind, step), [t])
  const labelRef = useRef(label)
  activeRef.current = active
  labelRef.current = label
  const { snapshot } = state
  const death = useCues(snapshot, active)
  useFootsteps(snapshot, active)
  useVoiceDucking(voice)
  const reveal = useRoleReveal(snapshot)
  useVoiceRoute(session, voice)
  const voiceChat = useVoiceChat(session, voice, snapshot?.selfId)
  const act = useCallback((action: Action) => session.act(action), [session])
  const rename = useCallback(
    (name: string) => {
      savePlayerName(name)
      act({ kind: 'rename', name })
    },
    [act],
  )
  const [ghostPanelOpen, setGhostPanelOpen] = useState(() => !isPhone())
  const [openTask, setOpenTask] = useState<string | null>(null)
  const use = snapshot?.actions.repair ? REPAIR : (snapshot?.actions.use ?? (snapshot?.actions.screen ? SURVEILLANCE : null))
  const watching = openTask === SURVEILLANCE && use === SURVEILLANCE
  const watchingRef = useRef(false)
  const lastCameraRef = useRef<number | null>(null)
  const openUsable = useCallback(() => {
    ignoreHeldKeys()
    const stick = stickRef.current
    stickIgnoredRef.current = Boolean(stick.x || stick.y)
    setOpenTask(use)
  }, [use])
  const closeWindow = useCallback(() => setOpenTask(null), [])
  const universe = snapshot ? BUILDINGS[snapshot.building]?.universe : undefined
  useMusic(universe, active)
  // Walking away or a meeting closes the task.
  const task = openTask === use ? snapshot?.tasks.find((candidate) => candidate.id === use) : undefined
  const repairing = openTask === REPAIR && use === REPAIR
  const windowOpen = repairing || watching || Boolean(task)
  watchingRef.current = watching
  const alive = snapshot?.alive
  windowOpenRef.current = windowOpen
  const working = task?.id ?? null
  const sentWorkingRef = useRef<string | null>(null)

  // The host shows the others that a visual task is being worked on.
  useEffect(() => {
    if (working === sentWorkingRef.current) return
    sentWorkingRef.current = working
    act({ kind: 'work', id: working })
  }, [working, act])

  useEffect(() => {
    if (openTask && openTask !== use) setOpenTask(null)
  }, [openTask, use])

  useEffect(() => {
    if (alive === false) setOpenTask(null)
  }, [alive])

  // Someone broke into the task being done.
  const disruptions = snapshot?.disruptions
  useEffect(() => setOpenTask(null), [disruptions])

  useEffect(() => {
    if (!windowOpen || !active) return
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      setOpenTask(null)
    }
    window.addEventListener('keydown', escape, true)
    return () => window.removeEventListener('keydown', escape, true)
  }, [windowOpen, active])

  useEffect(() => {
    const renderer = new GameRenderer(containerRef.current!)
    renderer.setTaskLabel(labelRef.current)
    rendererRef.current = renderer
    const unsubscribe = session.subscribe((next) => {
      // This screen is about to be replaced by the one of the real-life mode.
      if (isRealState(next)) return
      if (next.snapshot) renderer.update(next.snapshot)
      setState((current) => (sameSessionState(current, next) ? current : next))
    })
    const direction = (): Point => {
      const stick = stickRef.current
      if (!stickIgnoredRef.current && (stick.x || stick.y)) return stick
      // While watching, left and right change camera instead of walking away.
      return activeRef.current ? readKeyboard({ sideways: !watchingRef.current }) : STILL
    }
    const timer = setInterval(() => {
      const next = direction()
      if (windowOpenRef.current && (next.x || next.y)) setOpenTask(null)
      session.sendInput(next)
    }, INPUT_MS)
    return () => {
      clearInterval(timer)
      unsubscribe()
      renderer.dispose()
      rendererRef.current = null
    }
  }, [session])

  useEffect(() => rendererRef.current?.setTaskLabel(label), [label])
  useEffect(() => rendererRef.current?.setGoal(goal ?? null), [goal])
  useEffect(() => rendererRef.current?.setInBackground(windowOpen), [windowOpen])
  usePreparedPortraits(snapshot?.roster)

  return (
    <section className={active ? 'screen active' : 'screen'} data-phase={snapshot?.phase} onPointerEnter={onFocus}>
      <div className={snapshot?.condition === 'sick' ? 'viewport sick' : 'viewport'} ref={containerRef} />
      <TopMenu rejoin={rejoin} voice={voice} voiceChat={voiceChat} outfit={outfitIn(snapshot, act)} onQuit={onQuit} />
      {snapshot && !snapshot.meeting && snapshot.phase !== 'lobby' && (
        <Roster snapshot={snapshot} outfit={outfitIn(snapshot, act)} onRename={rename} />
      )}
      {snapshot && <RoomBadge snapshot={snapshot} />}
      {snapshot && <RoleBanner snapshot={snapshot} onCard={reveal.show} />}
      {snapshot && <Notebook snapshot={snapshot} />}
      {snapshot?.ghostChat && (
        <GhostPanel
          chat={snapshot.ghostChat}
          roster={snapshot.roster}
          selfId={snapshot.selfId}
          predictions={snapshot.predictions ?? {}}
          canPredict={!snapshot.alive}
          open={ghostPanelOpen}
          onToggle={setGhostPanelOpen}
          onAct={act}
        />
      )}
      {snapshot?.phase === 'playing' && !snapshot.alive && (
        <FollowBar roster={snapshot.roster} following={snapshot.following} active={active} onAct={act} />
      )}
      {snapshot && reveal.open && <RoleReveal snapshot={snapshot} onClose={reveal.hide} />}
      {snapshot && !windowOpen && <ActionButtons snapshot={snapshot} active={active} onAct={act} onUse={openUsable} />}
      {snapshot && <TaskList snapshot={snapshot} onAct={act} />}
      {snapshot && <TerrorGauge terror={snapshot.terror} />}
      {snapshot?.seized && <p className="lost-banner">{snapshot.cocooned ? t.cocoonedBanner : t.seizedBanner}</p>}
      {snapshot?.condition === 'lost' && <p className="lost-banner">{t.lostBanner}</p>}
      {snapshot?.phase === 'lobby' && (
        <LobbyPanel
          snapshot={snapshot}
          controls={session.controls}
          code={code}
          shareable={shareable}
          onTutorial={onTutorial}
          onAct={act}
          onRename={rename}
        />
      )}
      {snapshot && <CarryingBadge snapshot={snapshot} />}
      {(snapshot?.phase === 'playing' || snapshot?.phase === 'lobby') && snapshot.sabotage && (
        <SabotageAlert sabotage={snapshot.sabotage} />
      )}
      {repairing && (
        <RepairModal
          kind={snapshot?.sabotage?.kind === 'communications' ? 'communications' : 'lights'}
          universe={universe}
          onDone={() => {
            act({ kind: 'repair' })
            setOpenTask(null)
          }}
          onClose={closeWindow}
        />
      )}
      {watching && snapshot && (
        <SurveillanceModal
          session={session}
          building={BUILDINGS[snapshot.building]!}
          active={active}
          scrambled={snapshot.sabotage?.kind === 'communications'}
          trueColours={snapshot.settings.cameraTrueColours}
          initial={lastCameraRef.current}
          onWatch={(camera) => (lastCameraRef.current = camera)}
          onClose={closeWindow}
        />
      )}
      {task && (
        <TaskModal
          key={`${task.id}-${task.step}`}
          task={task}
          practice={snapshot?.phase === 'lobby'}
          universe={universe}
          onDone={() => {
            act({ kind: 'completeTask', id: task.id })
            setOpenTask(null)
          }}
          onClose={closeWindow}
        />
      )}
      {snapshot?.meeting && (
        <MeetingPanel
          roster={snapshot.roster}
          selfId={snapshot.selfId}
          alive={snapshot.alive && !snapshot.spectating}
          meeting={snapshot.meeting}
          active={active}
          collapsible={snapshot.settings.collapsibleMeeting}
          building={BUILDINGS[snapshot.building]}
          spots={spotsOf(snapshot)}
          here={hereOf(snapshot)}
          special={snapshot.special}
          power={snapshot.actions.power}
          predictions={snapshot.alive ? null : snapshot.predictions}
          onAct={act}
        />
      )}
      {snapshot?.winner && snapshot.summary && (
        <EndScreen snapshot={snapshot} winner={snapshot.winner} summary={snapshot.summary} controls={session.controls} onAct={act} />
      )}
      <Notice state={state} />
      {snapshot && <IdentityNotice snapshot={snapshot} />}
      {snapshot && voice && voiceChat.enabled && (
        <VoicePanel voice={voice} voiceChat={voiceChat} roster={snapshot.roster} active={active} />
      )}
      {death.count > 0 && snapshot?.phase === 'playing' && !snapshot.alive && <DeathFlash key={death.count} ghost={death.ghost} />}
      {snapshot && session.controls && <HostBar controls={session.controls} snapshot={snapshot} />}
      {snapshot && !snapshot.meeting && !windowOpen && (
        <TouchPad
          onChange={(stick) => {
            stickRef.current = stick
            if (!stick.x && !stick.y) stickIgnoredRef.current = false
          }}
        />
      )}
    </section>
  )
}
