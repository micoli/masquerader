import { BUILDINGS } from '../../shared/building/building'
import type { OutfitAccess } from './OutfitButton'
import { OutfitDialog } from './OutfitDialog'

export const OutfitAccessDialog = ({ snapshot, onAct, onClose }: OutfitAccess & { onClose: () => void }) => {
  const self = snapshot.roster.find((player) => player.id === snapshot.selfId)
  const taken = snapshot.roster.filter((player) => player !== self).map((player) => player.color)

  return (
    <OutfitDialog
      universe={BUILDINGS[snapshot.building]?.universe}
      taken={taken}
      current={self?.color}
      colourLocked={snapshot.phase !== 'lobby' && !self?.waiting}
      onDress={(dress) => onAct({ kind: 'dress', ...dress })}
      onClose={onClose}
    />
  )
}
