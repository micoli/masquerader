import type { Prediction } from '../core/types'

// A victim only counts when named at least that long before the murder, not as the killer closes in.
export const PREDICTION_HOLD_SECONDS = 10

interface Entry {
  victim: { target: string; held: number } | null
  // Undefined without a prediction, null for nobody.
  ejected: string | null | undefined
}

// What the ghosts predict; each prediction goes away once resolved, right or wrong.
export class Predictions {
  private readonly entries = new Map<string, Entry>()

  predictVictim(ghost: string, target: string | undefined): void {
    const entry = this.entryOf(ghost)
    if (target === undefined) return void (entry.victim = null)
    if (entry.victim?.target !== target) entry.victim = { target, held: 0 }
  }

  predictEjected(ghost: string, target: string | null | undefined): void {
    this.entryOf(ghost).ejected = target
  }

  tick(dt: number): void {
    this.entries.forEach(({ victim }) => {
      if (victim) victim.held += dt
    })
  }

  // Forgets ghosts who are no longer ones, and predictions about players who can no longer meet them.
  prune(isGhost: (id: string) => boolean, isLiving: (id: string) => boolean): void {
    this.entries.forEach((entry, ghost) => {
      if (!isGhost(ghost)) return void this.entries.delete(ghost)
      if (entry.victim && !isLiving(entry.victim.target)) entry.victim = null
      if (entry.ejected && !isLiving(entry.ejected)) entry.ejected = undefined
    })
  }

  // The ghosts who were right about the victim.
  murdered(id: string): string[] {
    return this.resolve(
      ({ victim }) => victim?.target === id && victim.held >= PREDICTION_HOLD_SECONDS,
      (entry) => (entry.victim = null),
    )
  }

  // The ghosts who were right about the outcome of the vote.
  voted(ejected: string | null): string[] {
    return this.resolve(
      (entry) => entry.ejected === ejected,
      (entry) => (entry.ejected = undefined),
    )
  }

  view(): Record<string, Prediction> {
    return Object.fromEntries(
      [...this.entries].map(([ghost, { victim, ejected }]) => [
        ghost,
        { ...(victim ? { victim: victim.target } : {}), ...(ejected !== undefined ? { ejected } : {}) },
      ]),
    )
  }

  private resolve(isRight: (entry: Entry) => boolean, clear: (entry: Entry) => void): string[] {
    const right = [...this.entries].filter(([, entry]) => isRight(entry)).map(([ghost]) => ghost)
    this.entries.forEach(clear)
    return right
  }

  private entryOf(ghost: string): Entry {
    const known = this.entries.get(ghost)
    if (known) return known
    const entry: Entry = { victim: null, ejected: undefined }
    this.entries.set(ghost, entry)
    return entry
  }
}
