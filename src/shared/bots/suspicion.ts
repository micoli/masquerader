import type { Remark, Spot } from '../core/types'

export const THRESHOLD = 3

// How much a clue weighs when the bot found it itself.
export const PROOF: Partial<Record<Remark, number>> = { sawKill: 10, sawVent: 8, contradiction: 4, nearBody: 2 }

// How much a clue weighs when another player claims it.
export const HEARSAY: Partial<Record<Remark, number>> = { sawKill: 3, sawVent: 3, contradiction: 2, nearBody: 1, suspect: 1 }

const LASTING: Remark[] = ['sawKill', 'sawVent']

export interface Clue {
  remark: Remark
  spot?: Spot
}

const weightOf = (clue: Clue | undefined) => (clue ? (PROOF[clue.remark] ?? 0) : 0)

export class Suspicion {
  private readonly clues = new Map<string, Clue>()
  private readonly rumours = new Map<string, number>()

  // What was actually witnessed outweighs a weaker clue about the same player.
  witness(id: string, remark: Remark, spot?: Spot): void {
    const clue = spot ? { remark, spot } : { remark }
    if (weightOf(clue) > weightOf(this.clues.get(id))) this.clues.set(id, clue)
  }

  hear(id: string, weight: number): void {
    this.rumours.set(id, (this.rumours.get(id) ?? 0) + weight)
  }

  of(id: string): number {
    return weightOf(this.clues.get(id)) + (this.rumours.get(id) ?? 0)
  }

  // The heaviest clue the bot found itself, to be told in a meeting.
  strongest(among: (id: string) => boolean): [string, Clue] | null {
    const [best] = [...this.clues].filter(([id]) => among(id)).sort(([, a], [, b]) => weightOf(b) - weightOf(a))
    return best ?? null
  }

  // The most suspected player, unless suspicion is too weak or shared.
  prime(among: (id: string) => boolean): string | null {
    const ids = new Set([...this.clues.keys(), ...this.rumours.keys()])
    const [first, second] = [...ids].filter(among).sort((a, b) => this.of(b) - this.of(a))
    if (!first || this.of(first) < THRESHOLD || (second && this.of(second) === this.of(first))) return null
    return first
  }

  // After a meeting only what was seen in the act lasts, and caught lies at half weight.
  adjourn(keepsContradictions: boolean): void {
    const caught = [...this.clues].filter(([, clue]) => clue.remark === 'contradiction')
    this.rumours.clear()
    this.clues.forEach((clue, id) => !LASTING.includes(clue.remark) && this.clues.delete(id))
    if (keepsContradictions) caught.forEach(([id]) => this.hear(id, PROOF.contradiction! / 2))
  }

  clear(): void {
    this.clues.clear()
    this.rumours.clear()
  }
}
