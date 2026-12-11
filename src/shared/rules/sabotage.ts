import { BOILER_SECONDS, TASK_RANGE } from '../core/config'
import { building, type Building } from '../building/building'
import type { Place } from '../building/places'
import type { Settings } from '../core/settings'
import type { Point, SabotageKind, SabotageView } from '../core/types'

export const sabotageStations = (kind: SabotageKind): Place[] => building().sabotage[kind]

export const offeredSabotages = (settings: Settings, { sabotage }: Building = building()): SabotageKind[] =>
  settings.communicationsSabotage && sabotage.communications.length ? ['lights', 'boiler', 'communications'] : ['lights', 'boiler']

export const isAt = (position: Point, station: Point): boolean =>
  Math.hypot(position.x - station.x, position.y - station.y) <= TASK_RANGE

export class Sabotage {
  private remaining: number

  constructor(readonly kind: SabotageKind) {
    this.remaining = kind === 'boiler' ? BOILER_SECONDS : Infinity
  }

  get stations(): Place[] {
    return sabotageStations(this.kind)
  }

  // The boiler needs one player on each of its stations at the same time; the others are repaired by hand.
  step(dt: number, players: (Point & { id: string })[]): 'repaired' | 'exploded' | null {
    if (this.kind !== 'boiler') return null
    const [first, second] = this.stations.map((station) => players.filter((p) => isAt(p, station)))
    if (first.some((a) => second.some((b) => a.id !== b.id))) return 'repaired'
    this.remaining -= dt
    return this.remaining <= 0 ? 'exploded' : null
  }

  view(): SabotageView {
    return {
      kind: this.kind,
      seconds: this.kind === 'boiler' ? Math.ceil(this.remaining) : null,
      stations: this.stations,
    }
  }
}
