export const SEND_RATES_HZ = [30, 20, 15, 10] as const

const SLOW_RTT_MS = 200
const FAST_RTT_MS = 100
const BLOCKED_TICKS = 3
const DEGRADE_COOLDOWN_MS = 1000
const IMPROVE_COOLDOWN_MS = 5000
// Ticks are not exactly regular; an update due a hair later than a tick still goes out with it.
const DUE_TOLERANCE_MS = 5

// How fast the host updates one guest: down at once when the link struggles, up slowly when it is healthy.
export class SendRate {
  private level = 0
  private changedAt: number
  private blocked = 0
  private nextDue = -Infinity

  constructor(private readonly now: () => number = () => performance.now()) {
    this.changedAt = now()
  }

  get hz(): number {
    return SEND_RATES_HZ[this.level]
  }

  get intervalMs(): number {
    return 1000 / this.hz
  }

  isDue(now: number): boolean {
    return now >= this.nextDue - DUE_TOLERANCE_MS
  }

  // Dues are kept on a regular grid, so a rate that is not a whole number of ticks (20 Hz) still averages out.
  markSent(now: number): void {
    const base = Number.isFinite(this.nextDue) ? this.nextDue : now
    const next = base + this.intervalMs
    this.nextDue = next < now - this.intervalMs ? now : next
  }

  // The previous update was still not delivered when the next one was due.
  held(): void {
    this.blocked++
    if (this.blocked >= BLOCKED_TICKS) this.degrade()
  }

  delivered(): void {
    this.blocked = 0
  }

  roundTrip(ms: number): void {
    if (ms > SLOW_RTT_MS) return this.degrade()
    if (ms < FAST_RTT_MS) this.improve()
  }

  private degrade(): void {
    const now = this.now()
    if (this.level === SEND_RATES_HZ.length - 1 || now - this.changedAt < DEGRADE_COOLDOWN_MS) return
    this.level++
    this.changedAt = now
  }

  private improve(): void {
    const now = this.now()
    if (this.level === 0 || this.blocked > 0 || now - this.changedAt < IMPROVE_COOLDOWN_MS) return
    this.level--
    this.changedAt = now
  }
}
