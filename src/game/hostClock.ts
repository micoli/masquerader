// The host's clock as read between two snapshots.
export class HostClock {
  private ahead = 0

  sync(clock: number): void {
    this.ahead = clock - performance.now() / 1000
  }

  now(): number {
    return performance.now() / 1000 + this.ahead
  }
}
