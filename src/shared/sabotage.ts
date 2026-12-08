import { BOILER_SECONDS, TASK_RANGE } from './config'
import { place, type Place } from './places'
import type { Point, SabotageKind, SabotageView } from './types'

export const SABOTAGE_STATIONS: Record<SabotageKind, Place[]> = {
  lights: [place('study', false, true)],
  boiler: [place('boilerRoom', true, true), place('conservatory', false, true)],
}

export const isAt = (position: Point, station: Point): boolean =>
  Math.hypot(position.x - station.x, position.y - station.y) <= TASK_RANGE

export class Sabotage {
  private remaining: number

  constructor(readonly kind: SabotageKind) {
    this.remaining = kind === 'boiler' ? BOILER_SECONDS : Infinity
  }

  get stations(): Place[] {
    return SABOTAGE_STATIONS[this.kind]
  }

  // The boiler needs one player on each of its stations at the same time; the lights are switched back on by hand.
  step(dt: number, players: (Point & { id: string })[]): 'repaired' | 'exploded' | null {
    if (this.kind === 'lights') return null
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
