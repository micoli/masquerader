import type { Protocol } from './protocol'

// The authoritative game the host runs; the module drives it and never looks inside.
export interface HostGame<P extends Protocol> {
  // What the host can do with the game, handed to its interface.
  readonly controls?: unknown
  // Changes whenever something worth saving changes.
  readonly revision: number
  step(seconds: number): void
  // Seats a player; false when the game is full.
  add(id: string, name: string, arrival: P['arrival']): boolean
  has(id: string): boolean
  nameOf(id: string): string | undefined
  disconnect(id: string): void
  reconnect(id: string): void
  // After a takeover, every human but this one gets the time to find the new host.
  holdPlacesBut(id: string): void
  claimHost(id: string): void
  setInput(id: string, input: P['input']): void
  act(id: string, action: P['action']): void
  snapshotFor(id: string): P['snapshot']
  // The player who takes over if the host disappears, null when takeover is off.
  successor(): string | null
  // For each listener, the volume of every speaker they may hear.
  hearing(): Map<string, Map<string, number>>
  save(): P['save']
}

export interface HostGameFactory<P extends Protocol, G extends HostGame<P>> {
  create(): G
  restore(save: P['save']): G
}
