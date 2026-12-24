import { CHAT_HISTORY, CHAT_LENGTH, RESULT_SECONDS } from '../core/config'
import type { Settings } from '../core/settings'
import type { ChatEntry, ChatLine, MeetingView, Remark, RemarkEntry, Role, Stage, VoteResult } from '../core/types'
import type { SpecialRole } from '../roles/roles'
import type { TimedLine } from './ghostChat'

// The quick remarks a human can post: noIdea names nobody, an alibi may name a companion, the others a suspect.
export const QUICK_REMARKS: Remark[] = [
  'noIdea',
  'suspect',
  'doubt',
  'nearBody',
  'sawKill',
  'sawVent',
  'alibi',
  'contradiction',
  'looksSick',
]

export const SPOTTED: Remark[] = ['alibi', 'contradiction']

export const isAccusation = (remark: Remark): boolean => remark === 'sawKill' || remark === 'sawVent'

export type Said = RemarkEntry & { from: string; dead: boolean }

export interface Voter {
  id: string
  alive: boolean
  connected: boolean
  bot?: boolean
}

export const tally = (votes: Map<string, string | null>): string | null => {
  const counts = new Map<string | null, number>()
  votes.forEach((target) => counts.set(target, (counts.get(target) ?? 0) + 1))
  const [first, second] = [...counts].sort((a, b) => b[1] - a[1])
  if (!first || first[1] === second?.[1]) return null
  return first[0]
}

export type MeetingSettings = Pick<Settings, 'discussionSeconds' | 'votingSeconds' | 'confirmEjects'>

export class Meeting {
  stage: Stage
  result: VoteResult | null = null
  private remaining: number
  private readonly votes = new Map<string, string | null>()
  private readonly skips = new Set<string>()
  private skippers: string[] = []
  private readonly chat: (ChatEntry & { dead: boolean; at?: number })[] = []
  private clock = 0
  // Unlike the chat, never trimmed: limits and counts last the whole meeting.
  private readonly remarks: Said[] = []
  // What each gambler bets on: a player, or null for nobody.
  readonly bets = new Map<string, string | null>()

  constructor(
    readonly caller: string,
    readonly body: string | null,
    private readonly settings: MeetingSettings,
    // Players who can only vote.
    readonly muted: ReadonlySet<string> = new Set(),
  ) {
    this.stage = settings.discussionSeconds ? 'discussion' : 'voting'
    this.remaining = settings.discussionSeconds || settings.votingSeconds
  }

  // Seconds since the meeting was called; a meeting saved by an older version had no clock.
  get elapsed(): number {
    return this.clock ?? 0
  }

  hasVoted(id: string): boolean {
    return this.votes.has(id)
  }

  // Players a living player claims to have caught in the act.
  accusations(): string[] {
    return this.remarks.flatMap(({ remark, about, dead }) => (isAccusation(remark) && about && !dead ? [about] : []))
  }

  remarksSince(index: number): readonly Said[] {
    return this.remarks.slice(index)
  }

  // Toggles the wish to end the discussion early.
  skipDiscussion(id: string): void {
    if (this.stage !== 'discussion') return
    if (!this.skips.delete(id)) this.skips.add(id)
  }

  vote(voter: string, target: string | null): void {
    if (this.stage !== 'voting' || this.votes.has(voter)) return
    this.votes.set(voter, target)
  }

  bet(gambler: string, target: string | null): boolean {
    if (this.stage !== 'voting' || this.votes.has(gambler) || this.bets.has(gambler)) return false
    this.bets.set(gambler, target)
    return true
  }

  // Returns false when the remark was refused.
  say(entry: ChatEntry, dead: boolean): boolean {
    if (this.muted.has(entry.from)) return false
    if ('remark' in entry && !this.admits(entry.from, entry)) return false
    if ('remark' in entry) this.remarks.push({ ...entry, dead })
    const line = { ...entry, dead, at: this.elapsed }
    this.chat.push('text' in line ? { ...line, text: line.text.slice(0, CHAT_LENGTH) } : line)
    if (this.chat.length > CHAT_HISTORY) this.chat.shift()
    return true
  }

  private admits(from: string, { remark, about }: RemarkEntry): boolean {
    const own = this.remarks.filter((said) => said.from === from)
    if (isAccusation(remark) && own.some((said) => isAccusation(said.remark))) return false
    if (remark === 'alibi' && own.some((said) => said.remark === 'alibi')) return false
    return !own.some((said) => said.remark === remark && said.about === about)
  }

  private remarksAbout(): MeetingView['remarksAbout'] {
    const counts: MeetingView['remarksAbout'] = {}
    this.remarks.forEach(({ remark, about, dead }) => {
      if (!about || dead) return
      const of = (counts[about] ??= {})
      of[remark] = (of[remark] ?? 0) + 1
    })
    return counts
  }

  // Returns true once the result has been shown long enough.
  step(
    dt: number,
    voters: Voter[],
    roleOf: (id: string) => Role | null,
    specialOf: (id: string) => SpecialRole | null = () => null,
    exists: (id: string) => boolean = () => true,
  ): boolean {
    this.clock = this.elapsed + dt
    this.remaining -= dt
    const expected = voters.filter((v) => v.alive && v.connected)
    this.skippers = expected.filter((v) => !v.bot).map((v) => v.id)
    const everyoneSkipped = this.stage === 'discussion' && this.skippers.length > 0 && this.skippers.every((id) => this.skips.has(id))
    if (everyoneSkipped) this.remaining = 0
    const everyoneVoted = this.stage === 'voting' && expected.every((v) => this.votes.has(v.id))
    if (this.remaining > 0 && !everyoneVoted) return false
    if (this.stage === 'result') return true
    if (this.stage === 'discussion') {
      this.stage = 'voting'
      this.remaining = this.settings.votingSeconds
      return false
    }
    // A ballot for someone who has left the game counts for nobody.
    const ejected = tally(new Map([...this.votes].filter(([, target]) => target === null || exists(target))))
    this.result = {
      votes: Object.fromEntries(this.votes),
      ejected,
      role: ejected && this.settings.confirmEjects ? roleOf(ejected) : null,
      ...(ejected && specialOf(ejected) === 'penitent' ? { penitence: { impostor: this.firstImpostorAgainst(ejected, roleOf) } } : {}),
    }
    this.stage = 'result'
    this.remaining = RESULT_SECONDS
    return false
  }

  // Votes keep the order in which they were cast.
  private firstImpostorAgainst(target: string, roleOf: (id: string) => Role | null): string | null {
    return [...this.votes].find(([voter, voted]) => voted === target && roleOf(voter) === 'impostor')?.[0] ?? null
  }

  private chatFor(dead: boolean, thread: readonly TimedLine[]): ChatLine[] {
    const heard = this.chat
      .filter((entry) => dead || !entry.dead)
      .map(({ dead: ghost, at = 0, ...entry }): TimedLine => (ghost ? { ...entry, at, ghost } : { ...entry, at }))
    return [...thread, ...heard].sort((a, b) => a.at - b.at).map(({ at: _, ...line }) => line)
  }

  // The thread is the ghosts' own, mixed in for those allowed to read it.
  viewFor(id: string, dead: boolean, archivist = false, thread: readonly TimedLine[] = []): MeetingView {
    return {
      caller: this.caller,
      body: this.body,
      stage: this.stage,
      seconds: Math.max(0, Math.ceil(this.remaining)),
      skip: {
        count: this.skippers.filter((skipper) => this.skips.has(skipper)).length,
        total: this.skippers.length,
        own: this.skips.has(id),
      },
      voted: [...this.votes.keys()],
      ownVote: this.votes.get(id),
      chat: this.chatFor(dead, dead ? thread : []),
      remarksAbout: this.remarksAbout(),
      said: this.remarks
        .filter((said) => said.from === id)
        .map(({ remark, about, spot }) => (spot ? { remark, about, spot } : { remark, about })),
      muted: [...this.muted],
      ...(archivist ? { ballots: Object.fromEntries(this.votes) } : {}),
      ...(this.bets.has(id) ? { bet: this.bets.get(id) } : {}),
      result: this.result,
    }
  }
}
