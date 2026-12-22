import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { HostControls } from '../../net/session'
import { MIN_PLAYERS } from '../../shared/core/config'
import type { Action, Snapshot } from '../../shared/core/types'
import type { LessonId } from '../../shared/tutorial/lesson'
import { LobbyGameTab } from './LobbyGameTab'
import { LobbyOutfitTab } from './LobbyOutfitTab'
import { LobbyPlayersTab } from './LobbyPlayersTab'
import { LobbyRolesTab } from './LobbyRolesTab'
import { LobbyTabBar } from './LobbyTabBar'
import type { LobbyTab } from './lobbyTabs'
import { PreferencesTab } from './PreferencesTab'

interface Props {
  snapshot: Snapshot
  controls?: HostControls
  code?: string
  shareable?: boolean
  initialTab?: LobbyTab
  onTutorial?: (lesson: LessonId) => void
  onAct: (action: Action) => void
  onRename: (name: string) => void
}

export const LobbyPanel = ({ snapshot, controls, code, shareable, initialTab = 'players', onTutorial, onAct, onRename }: Props) => {
  const { t } = useI18n()
  const [tab, setTab] = useState<LobbyTab>(initialTab)
  const [open, setOpen] = useState(true)
  const present = snapshot.roster.filter((player) => player.connected)
  const bots = snapshot.roster.filter((player) => player.bot).length
  const humans = present.filter((player) => !player.bot).length
  const missing = MIN_PLAYERS - snapshot.roster.length

  return (
    <details className="lobby-panel" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        <span className="mask">🎭</span>
        {t.lobbyTitle}
        <small className="tally">{t.playerTally(humans, bots)}</small>
      </summary>

      <LobbyTabBar current={tab} alert={snapshot.buildingVote && tab !== 'game' ? 'game' : undefined} onSelect={setTab} />

      <div className="lobby-tab-panel" id="lobby-tab-panel" role="tabpanel" aria-labelledby={`lobby-tab-${tab}`}>
        {tab === 'players' && (
          <LobbyPlayersTab
            snapshot={snapshot}
            controls={controls}
            code={shareable ? code : undefined}
            onTutorial={onTutorial}
            onCollapse={() => setOpen(false)}
            onAct={onAct}
            onRename={onRename}
          />
        )}
        {tab === 'outfit' && <LobbyOutfitTab snapshot={snapshot} onAct={onAct} />}
        {tab === 'game' && <LobbyGameTab snapshot={snapshot} controls={controls} onAct={onAct} />}
        {tab === 'roles' && <LobbyRolesTab snapshot={snapshot} controls={controls} onAct={onAct} onTried={() => setOpen(false)} />}
        {tab === 'preferences' && <PreferencesTab />}
      </div>

      <footer>
        {controls ? (
          <button className="primary start" disabled={missing > 0} onClick={controls.start}>
            {missing > 0 ? t.needPlayers : t.start}
          </button>
        ) : (
          <p className="waiting">{t.waitingHost}</p>
        )}
      </footer>
    </details>
  )
}
