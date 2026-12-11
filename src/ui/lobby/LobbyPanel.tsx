import { useI18n } from '../../i18n/language'
import type { HostControls } from '../../net/session'
import { BUILDING_IDS } from '../../shared/building/building'
import { MAX_PLAYERS, MIN_PLAYERS } from '../../shared/core/config'
import type { Action, Snapshot } from '../../shared/core/types'
import { BuildingVotePanel } from './BuildingVotePanel'
import { LobbySettings } from './LobbySettings'
import { PracticeRoleToggle } from './PracticeRoleToggle'
import { sortRoster } from '../common/sortRoster'
import { RenameButton } from '../menu/RenameButton'
import { OutfitButton } from '../outfit/OutfitButton'

interface Props {
  snapshot: Snapshot
  controls?: HostControls
  onAct: (action: Action) => void
  onRename: (name: string) => void
}

export const LobbyPanel = ({ snapshot, controls, onAct, onRename }: Props) => {
  const { t } = useI18n()
  const present = sortRoster(snapshot.roster).filter((player) => player.connected)
  const bots = snapshot.roster.filter((player) => player.bot).length
  const humans = present.filter((player) => !player.bot).length
  const missing = MIN_PLAYERS - snapshot.roster.length

  return (
    <details className="lobby-panel" open>
      <summary>
        <span className="mask">🎭</span>
        {t.gameSettings}
        <small className="tally">{t.playerTally(humans, bots)}</small>
      </summary>

      <section>
        <h4>{t.building}</h4>
        <div className="choices">
          {BUILDING_IDS.map((id) => (
            <button
              key={id}
              className={id === snapshot.building ? 'chosen' : undefined}
              aria-pressed={id === snapshot.building}
              disabled={!!snapshot.buildingVote}
              onClick={() => id !== snapshot.building && onAct({ kind: 'proposeBuilding', id })}
            >
              {t.buildings[id] ?? id}
            </button>
          ))}
        </div>
        {snapshot.buildingVote && <BuildingVotePanel snapshot={snapshot} vote={snapshot.buildingVote} onAct={onAct} />}
      </section>

      {controls && (
        <section className="bots">
          <h4>{t.bots}</h4>
          <div className="stepper">
            <button aria-label={t.removeBot} disabled={!bots} onClick={controls.removeBot}>
              −
            </button>
            <strong>{bots}</strong>
            <button aria-label={t.addBot} disabled={snapshot.roster.length >= MAX_PLAYERS} onClick={controls.addBot}>
              +
            </button>
          </div>
        </section>
      )}

      <section className="connected">
        <h4>
          {t.connectedPlayers}
          <span className="count">{present.length}</span>
        </h4>
        <ul className="players">
          {present.map(({ id, name, color, bot }) => {
            const entry = (
              <>
                <i style={{ background: color }} />
                <span className="player-name">{name}</span>
                <small>
                  {id === snapshot.selfId && t.you}
                  {bot && t.bot}
                </small>
              </>
            )
            return (
              <li key={id} className={bot ? 'bot' : undefined}>
                {id === snapshot.selfId ? (
                  <RenameButton name={name} onRename={onRename}>
                    {entry}
                  </RenameButton>
                ) : (
                  entry
                )}
              </li>
            )
          })}
        </ul>
        <OutfitButton snapshot={snapshot} onAct={onAct} />
      </section>

      {controls ? (
        <>
          <button className="primary start" disabled={missing > 0} onClick={controls.start}>
            {missing > 0 ? t.needPlayers : t.start}
          </button>
          <LobbySettings settings={snapshot.settings} onChange={controls.configure} />
        </>
      ) : (
        <p className="waiting">{t.waitingHost}</p>
      )}
      <PracticeRoleToggle snapshot={snapshot} onAct={onAct} />
    </details>
  )
}
