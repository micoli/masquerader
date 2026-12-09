import { BUILDING_VOTE_SECONDS } from '../core/config'
import type { BuildingVoteView } from '../core/types'

export class BuildingVote {
  private readonly ballots = new Map<string, boolean>()
  private remaining = BUILDING_VOTE_SECONDS

  constructor(
    readonly building: string,
    readonly proposer: string,
  ) {
    this.ballots.set(proposer, true)
  }

  cast(voter: string, agree: boolean): void {
    this.ballots.set(voter, agree)
  }

  // Only the players who voted count: half of them or more must agree.
  step(dt: number, voters: string[]): 'accepted' | 'rejected' | null {
    this.remaining -= dt
    const cast = voters.filter((id) => this.ballots.has(id))
    if (this.remaining > 0 && cast.length < voters.length) return null
    const agree = cast.filter((id) => this.ballots.get(id)).length
    return cast.length > 0 && agree * 2 >= cast.length ? 'accepted' : 'rejected'
  }

  viewFor(voter: string): BuildingVoteView {
    const ballots = [...this.ballots.values()]
    return {
      building: this.building,
      proposer: this.proposer,
      seconds: Math.max(0, Math.ceil(this.remaining)),
      agree: ballots.filter(Boolean).length,
      against: ballots.filter((agree) => !agree).length,
      ownVote: this.ballots.get(voter) ?? null,
    }
  }
}
