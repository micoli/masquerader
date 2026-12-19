import type { Remark, Spot } from '../core/types'

export const THRESHOLD = 3

// How much a clue weighs when the bot found it itself.
export const PROOF: Partial<Record<Remark, number>> = { sawKill: 10, sawVent: 8, contradiction: 4, nearBody: 2, looksSick: 2 }

// How much a clue weighs when another player claims it.
export const HEARSAY: Partial<Record<Remark, number>> = { sawKill: 3, sawVent: 3, contradiction: 3, nearBody: 1, suspect: 1, looksSick: 1 }

const LASTING: Remark[] = ['sawKill', 'sawVent']

export interface Clue {
  remark: Remark
  spot?: Spot
}

interface Claim {
  from: string
  about: string
  weight: number
  // A claim naming a place can be checked, so a retort does not cancel it.
  checkable: boolean
}

const weightOf = (clue: Clue | undefined) => (clue ? (PROOF[clue.remark] ?? 0) : 0)

export class Suspicion {
  private readonly clues = new Map<string, Clue>()
  // What the bot knows for sure without having seen it, such as a false accusation against itself.
  private readonly certainties = new Map<string, number>()
  private claims: Claim[] = []
  // Players seen doing a visual task: crewmates for sure, whatever is said about them.
  private readonly cleared = new Set<string>()

  exonerate(id: string): void {
    this.cleared.add(id)
  }

  trusts(id: string): boolean {
    return this.cleared.has(id)
  }

  // What was actually witnessed outweighs a weaker clue about the same player.
  witness(id: string, remark: Remark, spot?: Spot): void {
    const clue = spot ? { remark, spot } : { remark }
    if (weightOf(clue) > weightOf(this.clues.get(id))) this.clues.set(id, clue)
  }

  know(id: string, weight: number): void {
    this.certainties.set(id, (this.certainties.get(id) ?? 0) + weight)
  }

  hear(from: string, about: string, weight: number, checkable = false): void {
    this.claims.push({ from, about, weight, checkable })
  }

  // A sceptical bot ignores what suspected players claim, and two players blaming each other.
  of(id: string, sceptical = false): number {
    const heard = this.claims
      .filter((claim) => claim.about === id && claim.weight > 0)
      .filter((claim) => !(sceptical && (this.of(claim.from) >= THRESHOLD || (!claim.checkable && this.blames(id, claim.from)))))
      .concat(this.claims.filter((claim) => claim.about === id && claim.weight < 0))
      .reduce((sum, claim) => sum + claim.weight, 0)
    return this.firsthand(id) + heard
  }

  // The clues the bot found itself, heaviest first, to be told in a meeting.
  found(among: (id: string) => boolean): [string, Clue][] {
    return [...this.clues].filter(([id]) => !this.trusts(id) && among(id)).sort(([, a], [, b]) => weightOf(b) - weightOf(a))
  }

  // The most suspected player, unless suspicion is too weak or shared.
  prime(among: (id: string) => boolean, sceptical = false): string | null {
    const ids = new Set([...this.clues.keys(), ...this.certainties.keys(), ...this.claims.map((claim) => claim.about)])
    const score = (id: string) => this.of(id, sceptical)
    const [first, second] = [...ids].filter((id) => !this.trusts(id) && among(id)).sort((a, b) => score(b) - score(a))
    if (!first || score(first) < THRESHOLD || (second && score(second) === score(first))) return null
    return first
  }

  // After a meeting only what was seen in the act lasts, and caught lies at half weight.
  adjourn(keepsContradictions: boolean): void {
    const caught = [...this.clues].filter(([, clue]) => clue.remark === 'contradiction')
    this.claims = []
    this.certainties.clear()
    this.clues.forEach((clue, id) => !LASTING.includes(clue.remark) && this.clues.delete(id))
    if (keepsContradictions) caught.forEach(([id]) => this.know(id, PROOF.contradiction! / 2))
  }

  clear(): void {
    this.clues.clear()
    this.certainties.clear()
    this.cleared.clear()
    this.claims = []
  }

  private blames(from: string, about: string): boolean {
    return this.claims.some((claim) => claim.from === from && claim.about === about && claim.weight > 0)
  }

  private firsthand(id: string): number {
    return weightOf(this.clues.get(id)) + (this.certainties.get(id) ?? 0)
  }
}
