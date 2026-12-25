import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { RealHostControls } from '../../net/realProtocol'
import { MAX_REAL_PLAYERS } from '../../shared/realLife/limits'
import type { RealAction, RealSnapshot } from '../../shared/realLife/types'
import { useIsTouch } from '../common/useIsTouch'
import { InviteShare } from '../menu/InviteShare'
import { HouseRules } from './HouseRules'
import { RealRolesPanel } from './RealRolesPanel'
import { RealRoster } from './RealRoster'
import { RealSettingsPanel } from './RealSettingsPanel'
import { ScanButton } from './ScanButton'
import { SurveyScreen } from './SurveyScreen'
import { SurveySection } from './SurveySection'
import type { Scan } from './useScan'

interface Props {
  snapshot: RealSnapshot
  code: string
  controls?: RealHostControls
  onAct: (action: RealAction) => void
  onRename: (name: string) => void
  scan: Scan
}

export const RealLobby = ({ snapshot, code, controls, onAct, onRename, scan }: Props) => {
  const { t } = useI18n()
  const touch = useIsTouch()
  const count = snapshot.roster.length
  const [surveying, setSurveying] = useState(false)
  const { blockers } = snapshot
  const self = snapshot.roster.find(({ id }) => id === snapshot.selfId)

  const label = () => {
    if (blockers.includes('players')) return t.needPlayers
    if (blockers.includes('emergency') || blockers.includes('tasks')) return t.real.notReady
    return blockers.length ? t.real.needBadges : t.start
  }

  if (surveying && snapshot.surveyor === snapshot.selfId) {
    return <SurveyScreen survey={snapshot.survey ?? {}} onAct={onAct} onClose={() => setSurveying(false)} />
  }

  return (
    <div className="real-page">
      <h2>{t.real.lobby}</h2>
      {controls && touch && <p className="real-warning">{t.real.keepAwake}</p>}
      {!self && <p>{controls ? t.real.unseated : t.real.watching}</p>}
      <InviteShare code={code} />
      <section className="real-section">
        <h3>{t.real.playerCount(count, MAX_REAL_PLAYERS)}</h3>
        <RealRoster snapshot={snapshot} onRename={onRename} onRemove={controls?.remove} />
      </section>
      {self && !self.badge && <p className="real-warning">{t.real.scanYourBadge}</p>}
      <SurveySection snapshot={snapshot} onNameSurveyor={controls?.nameSurveyor} onSurvey={() => setSurveying(true)} />
      <RealSettingsPanel settings={snapshot.settings} onChange={controls?.configure} />
      <RealRolesPanel settings={snapshot.settings} onChange={controls?.configure} />
      <HouseRules />
      {self && <ScanButton scan={scan} />}
      <footer>
        {controls ? (
          <button className="primary real-main" disabled={blockers.length > 0} onClick={controls.start}>
            {label()}
          </button>
        ) : (
          <p className="waiting">{t.waitingHost}</p>
        )}
      </footer>
    </div>
  )
}
