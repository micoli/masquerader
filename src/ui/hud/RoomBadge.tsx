import { useI18n } from '../../i18n/language'
import { BUILDINGS } from '../../shared/building/building'
import { locate } from '../../shared/building/locate'
import type { Snapshot } from '../../shared/core/types'

export const RoomBadge = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()
  const self = snapshot.players.find((player) => player.id === snapshot.selfId)
  const building = BUILDINGS[snapshot.building]
  if (!self || !building) return null

  const place = locate(building, self)
  const name = (room: string) => t.rooms[room] ?? room
  if (place && 'room' in place) return <div className="room-badge">{name(place.room)}</div>

  const names = place?.between.map(name) ?? []
  return <div className="room-badge">{names.length > 1 ? t.corridorBetween(names) : t.corridor}</div>
}
