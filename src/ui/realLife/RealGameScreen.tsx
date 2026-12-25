import { useCallback } from 'react'
import type { RealSession } from '../../net/realProtocol'
import type { RealAction } from '../../shared/realLife/types'
import { savePlayerName } from '../common/storage'
import { TopMenu } from '../menu/TopMenu'
import { NeutralRound } from './NeutralRound'
import { RealLobby } from './RealLobby'
import { RealNotice } from './RealNotice'
import { RealRound } from './RealRound'
import { StationWindow } from './StationWindow'
import { useRealCues } from './useRealCues'
import { useRealState } from './useRealState'
import { useScan } from './useScan'
import './realLife.css'

interface Props {
  session: RealSession
  code: string
  rejoin?: string
  onQuit?: () => void
}

export const RealGameScreen = ({ session, code, rejoin, onQuit }: Props) => {
  const state = useRealState(session)
  const { snapshot } = state
  const scan = useScan(session, state)
  const { controls } = session
  const seated = !!snapshot?.roster.some(({ id }) => id === snapshot.selfId)
  useRealCues(snapshot)
  const act = useCallback((action: RealAction) => session.act(action), [session])
  const rename = useCallback(
    (name: string) => {
      savePlayerName(name)
      act({ kind: 'rename', name })
    },
    [act],
  )

  return (
    <section className="real-life" data-phase={snapshot?.phase}>
      <TopMenu rejoin={rejoin} onQuit={onQuit} />
      {snapshot?.phase === 'lobby' && (
        <RealLobby snapshot={snapshot} code={code} controls={controls} onAct={act} onRename={rename} scan={scan} />
      )}
      {snapshot && snapshot.phase !== 'lobby' && !seated && <NeutralRound snapshot={snapshot} controls={controls} />}
      {snapshot && snapshot.phase !== 'lobby' && seated && <RealRound snapshot={snapshot} controls={controls} scan={scan} onAct={act} />}
      {snapshot?.open && <StationWindow open={snapshot.open} onAct={act} />}
      <RealNotice state={state} />
    </section>
  )
}
