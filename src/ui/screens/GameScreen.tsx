import { useCallback, useEffect, useRef, useState } from 'react'
import { readKeyboard } from '../../game/input'
import { GameRenderer } from '../../game/renderer'
import { useI18n } from '../../i18n/language'
import type { Session, SessionState } from '../../net/session'
import type { Action, TaskKind } from '../../shared/core/types'
import { ActionButtons } from '../hud/ActionButtons'
import { BuildingPicker } from '../lobby/BuildingPicker'
import { BuildingVotePanel } from '../lobby/BuildingVotePanel'
import { CarryingBadge } from '../hud/CarryingBadge'
import { DeathFlash } from '../hud/DeathFlash'
import { EndScreen } from './EndScreen'
import { HostBar } from '../hud/HostBar'
import { LobbyPanel } from '../lobby/LobbyPanel'
import { MeetingPanel } from '../meeting/MeetingPanel'
import { Notice } from '../hud/Notice'
import { RepairModal } from '../tasks/RepairModal'
import { RoomBadge } from '../hud/RoomBadge'
import { RoleBanner } from '../hud/RoleBanner'
import { Roster } from '../hud/Roster'
import { SabotageAlert } from '../hud/SabotageAlert'
import { SabotageButtons } from '../hud/SabotageButtons'
import { TaskList } from '../hud/TaskList'
import { TopMenu } from '../menu/TopMenu'
import { TaskModal } from '../tasks/TaskModal'
import { TouchPad } from '../hud/TouchPad'
import { taskLabel } from '../tasks/taskLabel'
import { useCues } from '../audio/useCues'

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
      <TopMenu code={code} shareable={shareable} onQuit={onQuit} />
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
