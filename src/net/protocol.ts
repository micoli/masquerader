import type { Protocol, Arrival as BaseArrival } from '@micoli/p2p-game'
import type { Dress } from '../shared/core/outfit'
import type { Action, Point, Snapshot } from '../shared/core/types'
import type { WorldSave } from '../shared/core/world'

export interface Arrival extends BaseArrival {
  dress?: Dress
}

export interface GameProtocol extends Protocol {
  arrival: Arrival
  snapshot: Snapshot
  input: Point
  action: Action
  save: WorldSave
}
