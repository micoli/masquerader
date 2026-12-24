import { useI18n } from '../../i18n/language'
import type { RealHostControls } from '../../net/realProtocol'
import { MIN_PLAYERS } from '../../shared/core/config'
import { MAX_REAL_PLAYERS } from '../../shared/realLife/limits'
import type { RealAction, RealSnapshot } from '../../shared/realLife/types'
import { useIsTouch } from '../common/useIsTouch'
import { InviteShare } from '../menu/InviteShare'
import { RealRoster } from './RealRoster'
import { RealSettingsPanel } from './RealSettingsPanel'
import { ScanButton } from './ScanButton'
import type { Scan } from './useScan'

interface Props {
  snapshot: RealSnapshot
  code: string
  controls?: RealHostControls
  onAct: (action: RealAction) => void
  onRename: (name: string) => void
  scan: Scan
}

export const RealLobby = ({ snapshot, code, controls, onRename, scan }: Props) => {
  const { t } = useI18n()
  const touch = useIsTouch()
  const count = snapshot.roster.length
  const missing = count < MIN_PLAYERS

  return (
    <div className="real-page">
      <h2>{t.real.lobby}</h2>
      {controls && touch && <p className="real-warning">{t.real.keepAwake}</p>}
      <InviteShare code={code} />
      <section className="real-section">
        <h3>{t.real.playerCount(count, MAX_REAL_PLAYERS)}</h3>
        <RealRoster snapshot={snapshot} onRename={onRename} onRemove={controls?.remove} />
      </section>
      <RealSettingsPanel settings={snapshot.settings} onChange={controls?.configure} />
      <ScanButton scan={scan} />
      <footer>
        {controls ? (
          <button className="primary real-main" disabled={missing} onClick={controls.start}>
            {missing ? t.needPlayers : t.start}
          </button>
        ) : (
          <p className="waiting">{t.waitingHost}</p>
        )}
      </footer>
    </div>
  )
}
