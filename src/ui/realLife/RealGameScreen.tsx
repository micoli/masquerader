import { useCallback } from 'react'
import { useI18n } from '../../i18n/language'
import type { RealSession } from '../../net/realProtocol'
import type { RealAction } from '../../shared/realLife/types'
import { savePlayerName } from '../common/storage'
import { BackToLobbyButton } from '../lobby/BackToLobbyButton'
import { TopMenu } from '../menu/TopMenu'
import { RealLobby } from './RealLobby'
import { RealNotice } from './RealNotice'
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
  const { t } = useI18n()
  const state = useRealState(session)
  const { snapshot } = state
  const scan = useScan(session, state)
  const { controls } = session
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
      {snapshot?.phase === 'playing' && (
        <div className="real-page">
          <p>{t.real.playing}</p>
          {controls && <BackToLobbyButton message={t.confirmInterruptRound} onBack={controls.backToLobby} />}
        </div>
      )}
      <RealNotice state={state} />
    </section>
  )
}
