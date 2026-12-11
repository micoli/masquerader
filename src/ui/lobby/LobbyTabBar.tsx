import { useI18n } from '../../i18n/language'
import { LOBBY_TABS, type LobbyTab } from './lobbyTabs'

interface Props {
  current: LobbyTab
  alert?: LobbyTab
  onSelect: (tab: LobbyTab) => void
}

export const LobbyTabBar = ({ current, alert, onSelect }: Props) => {
  const { t } = useI18n()

  return (
    <div className="lobby-tabs" role="tablist">
      {LOBBY_TABS.map((tab) => (
        <button
          key={tab}
          role="tab"
          id={`lobby-tab-${tab}`}
          aria-selected={tab === current}
          aria-controls="lobby-tab-panel"
          onClick={() => onSelect(tab)}
        >
          {t.lobbyTabs[tab]}
          {tab === alert && <span className="alert-dot" aria-label={t.buildingVoteOngoing} />}
        </button>
      ))}
    </div>
  )
}
