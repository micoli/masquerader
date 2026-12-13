import type { Building } from '../building/building'
import { locate, sameSpot } from '../building/locate'
import type { Point, Spot } from '../core/types'

const MERGE_SECONDS = 2

export interface Visit {
  spot: Spot
  from: number
  to: number
}

export const spotOf = (building: Building, point: Point): Spot | null => locate(building, point)

export class Trail {
  private readonly visits = new Map<string, Visit[]>()

  // Visits that ended more than `keepSeconds` ago are dropped.
  note(id: string, spot: Spot, time: number, keepSeconds = Infinity): void {
    const visits = (this.visits.get(id) ?? []).filter((visit) => time - visit.to <= keepSeconds)
    this.visits.set(id, visits)
    const last = visits.at(-1)
    if (last && sameSpot(last.spot, spot) && time - last.to <= MERGE_SECONDS) {
      last.to = time
      return
    }
    visits.push({ spot, from: time, to: time })
  }

  of(id: string): Visit[] {
    return this.visits.get(id) ?? []
  }

  // When anyone but `except` was last seen in a room, or -Infinity if never.
  lastSeenIn(room: string, except: string): number {
    return Math.max(
      -Infinity,
      ...[...this.visits]
        .filter(([id]) => id !== except)
        .flatMap(([, visits]) => visits)
        .filter(({ spot }) => 'room' in spot && spot.room === room)
        .map(({ to }) => to),
    )
  }

  during(id: string, from: number, to: number): Visit[] {
    return this.of(id).filter((visit) => visit.to >= from && visit.from <= to)
  }

  clear(): void {
    this.visits.clear()
  }
}
