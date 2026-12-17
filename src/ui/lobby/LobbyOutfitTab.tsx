import { BUILDINGS } from '../../shared/building/building'
import type { Dress } from '../../shared/core/outfit'
import type { Action, Snapshot } from '../../shared/core/types'
import { saveDress } from '../common/storage'
import { OutfitEditor } from '../outfit/OutfitEditor'

interface Props {
  snapshot: Snapshot
  onAct: (action: Action) => void
}

export const LobbyOutfitTab = ({ snapshot, onAct }: Props) => {
  const self = snapshot.roster.find((player) => player.id === snapshot.selfId)
  const taken = snapshot.roster.filter((player) => player !== self).map((player) => player.color)

  const wear = (dress: Dress) => {
    saveDress(dress)
    onAct({ kind: 'dress', ...dress })
  }

  return (
    <div className="outfit-inline">
      <OutfitEditor universe={BUILDINGS[snapshot.building]?.universe} taken={taken} current={self?.color} confirm={{ onChange: wear }} />
    </div>
  )
}
