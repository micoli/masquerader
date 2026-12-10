import { building } from '../building/building'
import { locate, type Whereabouts } from '../building/locate'
import type { Point } from '../core/types'

const MERGE_SECONDS = 2

export type Spot = NonNullable<Whereabouts>

export interface Visit {
  spot: Spot
  from: number
  to: number
}

export const spotOf = (point: Point): Spot | null => locate(building(), point)

const roomsOf = (spot: Spot) => ('room' in spot ? [spot.room] : spot.between)

export const sameSpot = (a: Spot, b: Spot): boolean =>
  'room' in a ? 'room' in b && a.room === b.room : 'between' in b && a.between.join() === b.between.join()

// A corridor touches the rooms it links: being seen in it does not belie being in one of them.
export const nearSpot = (a: Spot, b: Spot): boolean =>
  sameSpot(a, b) || ('room' in a !== 'room' in b && roomsOf(a).some((room) => roomsOf(b).includes(room)))

export class Trail {
  private readonly visits = new Map<string, Visit[]>()

  note(id: string, spot: Spot, time: number): void {
    const visits = this.visits.get(id) ?? []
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

  during(id: string, from: number, to: number): Visit[] {
    return this.of(id).filter((visit) => visit.to >= from && visit.from <= to)
  }

  clear(): void {
    this.visits.clear()
  }
}
