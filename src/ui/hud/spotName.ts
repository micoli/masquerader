import type { Messages } from '../../i18n/fr'
import type { Spot } from '../../shared/core/types'

export const spotName = (t: Messages, spot: Spot): string => {
  const name = (room: string) => t.rooms[room] ?? room
  if ('room' in spot) return name(spot.room)
  return spot.between.length > 1 ? t.corridorBetween(spot.between.map(name)) : t.corridor
}
