import { useCallback, useEffect, useRef, useState } from 'react'
import { readKeyboard } from '../game/input'
import { GameRenderer } from '../game/renderer'
import { useI18n } from '../i18n/language'
import type { Session, SessionState } from '../net/session'
import type { Action, TaskKind } from '../shared/types'
import { ActionButtons } from './ActionButtons'
import { BuildingPicker } from './BuildingPicker'
import { BuildingVotePanel } from './BuildingVotePanel'
import { CarryingBadge } from './CarryingBadge'
import { DeathFlash } from './DeathFlash'
import { EndScreen } from './EndScreen'
import { HostBar } from './HostBar'
import { LobbyPanel } from './LobbyPanel'
import { InviteButton } from './InviteButton'
import { MeetingPanel } from './MeetingPanel'
import { MuteButton } from './MuteButton'
import { Notice } from './Notice'
import { RepairModal } from './RepairModal'
import { RoomBadge } from './RoomBadge'
import { RoleBanner } from './RoleBanner'
import { Roster } from './Roster'
import { SabotageAlert } from './SabotageAlert'
import { SabotageButtons } from './SabotageButtons'
import { TaskList } from './TaskList'
import { TaskModal } from './tasks/TaskModal'
import { TouchPad } from './TouchPad'
import { taskLabel } from './taskLabel'
import { useCues } from './useCues'

const INPUT_MS = 50
const REPAIR = 'repair'

interface Props {
  session: Session
  code: string
  active: boolean
  shareable?: boolean
  onQuit?: () => void
  onFocus?: () => void
}

export const GameScreen = ({ session, code, active, shareable, onQuit, onFocus }: Props) => {
  const { t } = useI18n()
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<GameRenderer | null>(null)
  const activeRef = useRef(active)
  const stickRef = useRef({ x: 0, y: 0 })
  const [state, setState] = useState<SessionState>({ snapshot: null, error: null })
  const label = useCallback((kind: TaskKind, step: number) => taskLabel(t, kind, step), [t])
  const labelRef = useRef(label)
  activeRef.current = active
  labelRef.current = label
  const { snapshot } = state
  const deaths = useCues(snapshot, active)
  const act = useCallback((action: Action) => session.act(action), [session])
  const [openTask, setOpenTask] = useState<string | null>(null)
  const use = snapshot?.actions.repair ? REPAIR : (snapshot?.actions.use ?? null)
  const openUsable = useCallback(() => setOpenTask(use), [use])
  // Walking away or a meeting closes the task.
  const task = openTask === use ? snapshot?.tasks.find((candidate) => candidate.id === use) : undefined

  useEffect(() => {
    if (openTask && openTask !== use) setOpenTask(null)
  }, [openTask, use])

  useEffect(() => {
    const renderer = new GameRenderer(containerRef.current!)
    renderer.setTaskLabel(labelRef.current)
    rendererRef.current = renderer
    const unsubscribe = session.subscribe((next) => {
      if (next.snapshot) renderer.update(next.snapshot)
      setState(next)
    })
    const timer = setInterval(() => {
      const stick = stickRef.current
      if (stick.x || stick.y) return session.sendInput(stick)
      session.sendInput(activeRef.current ? readKeyboard() : { x: 0, y: 0 })
    }, INPUT_MS)
    return () => {
      clearInterval(timer)
      unsubscribe()
      renderer.dispose()
      rendererRef.current = null
    }
  }, [session])

  useEffect(() => rendererRef.current?.setTaskLabel(label), [label])

  return (
    <section className={active ? 'screen active' : 'screen'} data-phase={snapshot?.phase} onPointerEnter={onFocus}>
      <div className="viewport" ref={containerRef} />
      <div className="top">
        {onQuit && <button onClick={onQuit}>{t.quit}</button>}
        {shareable && <InviteButton code={code} />}
        <MuteButton />
      </div>
      {snapshot && !snapshot.meeting && snapshot.phase !== 'lobby' && <Roster snapshot={snapshot} />}
      {snapshot && !snapshot.meeting && <RoomBadge snapshot={snapshot} />}
      {snapshot && <RoleBanner snapshot={snapshot} />}
      {snapshot && <ActionButtons snapshot={snapshot} active={active} onAct={act} onUse={openUsable} />}
      {snapshot && <TaskList snapshot={snapshot} />}
      {snapshot?.phase === 'lobby' && <LobbyPanel snapshot={snapshot} controls={session.controls} onAct={act} />}
      {snapshot && <CarryingBadge snapshot={snapshot} />}
      {snapshot && snapshot.phase === 'ended' &&
        (snapshot.buildingVote ? (
          <BuildingVotePanel snapshot={snapshot} vote={snapshot.buildingVote} onAct={act} />
        ) : (
          <BuildingPicker snapshot={snapshot} onAct={act} />
        ))}
      {(snapshot?.phase === 'playing' || snapshot?.phase === 'lobby') && snapshot.sabotage && <SabotageAlert sabotage={snapshot.sabotage} />}
      {snapshot && <SabotageButtons snapshot={snapshot} onAct={act} />}
      {openTask === REPAIR && use === REPAIR && (
        <RepairModal
          onDone={() => {
            act({ kind: 'repair' })
            setOpenTask(null)
          }}
          onClose={() => setOpenTask(null)}
        />
      )}
      {task && (
        <TaskModal
          key={`${task.id}-${task.step}`}
          task={task}
          practice={snapshot?.phase === 'lobby'}
          onDone={() => {
            act({ kind: 'completeTask', id: task.id })
            setOpenTask(null)
          }}
          onClose={() => setOpenTask(null)}
        />
      )}
      {snapshot?.meeting && <MeetingPanel snapshot={snapshot} meeting={snapshot.meeting} onAct={act} />}
      {snapshot?.winner && <EndScreen snapshot={snapshot} winner={snapshot.winner} />}
      <Notice state={state} />
      {deaths > 0 && snapshot?.phase === 'playing' && !snapshot.alive && <DeathFlash key={deaths} />}
      {snapshot && session.controls && <HostBar controls={session.controls} snapshot={snapshot} />}
      {snapshot && !snapshot.meeting && <TouchPad onChange={(stick) => (stickRef.current = stick)} />}
    </section>
  )
}
