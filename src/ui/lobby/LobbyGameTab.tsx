import { useI18n } from '../../i18n/language'
import type { HostControls } from '../../net/session'
import { BUILDING_IDS, BUILDINGS } from '../../shared/building/building'
import { recommendedBuildings } from '../../shared/building/recommend'
import type { Action, Snapshot } from '../../shared/core/types'
import { BuildingVotePanel } from './BuildingVotePanel'
import { LobbySettings } from './LobbySettings'
import { UniverseBadge } from './UniverseBadge'

interface Props {
  snapshot: Snapshot
  controls?: HostControls
  onAct: (action: Action) => void
}

export const LobbyGameTab = ({ snapshot, controls, onAct }: Props) => {
  const { t } = useI18n()
  const count = snapshot.roster.filter((player) => !player.waiting).length
  const recommended = recommendedBuildings(BUILDINGS, count)
  const warn = recommended.size > 0 && !recommended.has(snapshot.building)

  return (
    <>
      <section>
        <h4>{t.building}</h4>
        <div className="building-choices">
          {BUILDING_IDS.map((id) => (
            <button
              key={id}
              className={id === snapshot.building ? 'chosen' : undefined}
              aria-pressed={id === snapshot.building}
              disabled={!!snapshot.buildingVote}
              onClick={() => id !== snapshot.building && onAct({ kind: 'proposeBuilding', id })}
            >
              <img src={BUILDINGS[id]!.icon} alt="" />
              <span>{t.buildings[id] ?? id}</span>
              <UniverseBadge universe={BUILDINGS[id]!.universe} />
              {recommended.has(id) && <small className="recommended">{t.buildingRecommended}</small>}
            </button>
          ))}
        </div>
        {warn && <small className="building-warning">{t.buildingNotRecommended(count)}</small>}
        {snapshot.buildingVote && <BuildingVotePanel snapshot={snapshot} vote={snapshot.buildingVote} onAct={onAct} />}
      </section>
      <LobbySettings
        settings={snapshot.settings}
        horror={BUILDINGS[snapshot.building]?.universe === 'horror'}
        onChange={controls?.configure}
      />
    </>
  )
}
