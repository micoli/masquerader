import { useI18n } from '../../i18n/language'
import type { HostControls } from '../../net/session'
import { MAX_PLAYERS } from '../../shared/core/config'
import type { Action, Snapshot } from '../../shared/core/types'
import type { LessonId } from '../../shared/tutorial/lesson'
import { sortRoster } from '../common/sortRoster'
import { loadDress, saveDress } from '../common/storage'
import { InviteShare } from '../menu/InviteShare'
import { RenameButton } from '../menu/RenameButton'
import { LobbyActiveRoles } from './LobbyActiveRoles'
import { LobbyTutorialButtons } from './LobbyTutorialButtons'
import { PracticeRoleToggle } from './PracticeRoleToggle'

interface Props {
  snapshot: Snapshot
  controls?: HostControls
  code?: string
  onTutorial?: (lesson: LessonId) => void
  onCollapse?: () => void
  onAct: (action: Action) => void
  onRename: (name: string) => void
}

export const LobbyPlayersTab = ({ snapshot, controls, code, onTutorial, onCollapse, onAct, onRename }: Props) => {
  const { t } = useI18n()
  const present = sortRoster(snapshot.roster).filter((player) => player.connected)
  const self = snapshot.roster.find((player) => player.id === snapshot.selfId)
  const taken = snapshot.roster.filter((player) => player !== self).map((player) => player.color)
  const pickColour = (color: string | null) => {
    const dress = { ...loadDress(), color }
    saveDress(dress)
    onAct({ kind: 'dress', ...dress })
  }
  const bots = snapshot.roster.filter((player) => player.bot).length

  return (
    <>
      {code && <InviteShare code={code} />}
      {controls && (
        <div className="row">
          <span>{t.bots}</span>
          <div className="stepper">
            <button aria-label={t.removeBot} disabled={!bots} onClick={controls.removeBot}>
              −
            </button>
            <strong>{bots}</strong>
            <button aria-label={t.addBot} disabled={snapshot.roster.length >= MAX_PLAYERS} onClick={controls.addBot}>
              +
            </button>
          </div>
        </div>
      )}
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
                <RenameButton
                  name={name}
                  colour={{ value: color, taken, onChange: pickColour }}
                  outfit={{ snapshot, onAct }}
                  onRename={onRename}
                >
                  {entry}
                </RenameButton>
              ) : (
                entry
              )}
            </li>
          )
        })}
      </ul>

      <LobbyActiveRoles settings={snapshot.settings} />

      {onTutorial && <LobbyTutorialButtons onStart={onTutorial} />}

      <PracticeRoleToggle snapshot={snapshot} onAct={onAct} onChosen={onCollapse} />
    </>
  )
}
