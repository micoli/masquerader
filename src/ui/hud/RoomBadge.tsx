import { useI18n } from '../../i18n/language'
import { BUILDINGS } from '../../shared/building/building'
import { locate } from '../../shared/building/locate'
import type { Snapshot } from '../../shared/core/types'
import { spotName } from './spotName'

export const RoomBadge = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()
  const self = snapshot.players.find((player) => player.id === snapshot.selfId)
  const building = BUILDINGS[snapshot.building]
  if (!self || !building) return null

  const place = locate(building, self)
  return <div className="room-badge">{place ? spotName(t, place) : t.corridor}</div>
}
