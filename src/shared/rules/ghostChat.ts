import { CHAT_HISTORY, CHAT_LENGTH } from '../core/config'
import type { ChatLine, GhostChatView } from '../core/types'

// A line placed by the time since the start of the meeting, zero when written before it.
export type TimedLine = ChatLine & { at: number }

// What ghosts and waiting players write to each other, from the start of a round to its end.
export class GhostChat {
  private lines: TimedLine[] = []
  private total = 0

  say(from: string, text: string, at: number): void {
    this.total++
    this.lines = [...this.lines, { from, text: text.slice(0, CHAT_LENGTH), ghost: true as const, at }].slice(-CHAT_HISTORY)
  }

  // A new meeting starts: everything said so far comes before it.
  settle(): void {
    this.lines = this.lines.map((line) => ({ ...line, at: 0 }))
  }

  history(): readonly TimedLine[] {
    return this.lines
  }

  view(): GhostChatView {
    return { total: this.total, lines: this.lines.map(({ at: _, ...line }) => line) }
  }
}
