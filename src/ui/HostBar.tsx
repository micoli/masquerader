import { useI18n } from '../i18n/language'
import type { HostControls } from '../net/session'
import { MAX_PLAYERS, MIN_PLAYERS } from '../shared/config'
import type { Snapshot } from '../shared/types'
import { LobbySettings } from './LobbySettings'

interface Props {
  controls: HostControls
  snapshot: Snapshot
}

export const HostBar = ({ controls, snapshot }: Props) => {
  const { t } = useI18n()

  if (snapshot.phase === 'meeting') return null

  if (snapshot.phase !== 'lobby') {
    return (
      <div className={snapshot.phase === 'ended' ? 'bar over' : 'bar corner'}>
        <button onClick={controls.backToLobby}>{t.backToLobby}</button>
      </div>
    )
  }

  const enough = snapshot.roster.length >= MIN_PLAYERS

  return (
    <div className="bar">
      <LobbySettings settings={snapshot.settings} onChange={controls.configure} />
      <button disabled={!snapshot.roster.some((p) => p.bot)} onClick={controls.removeBot}>
        {t.removeBot}
      </button>
      <button className="primary" disabled={!enough} title={enough ? undefined : t.needPlayers} onClick={controls.start}>
        {t.start}
      </button>
      <button disabled={snapshot.roster.length >= MAX_PLAYERS} onClick={controls.addBot}>
        {t.addBot}
      </button>
    </div>
  )
}
