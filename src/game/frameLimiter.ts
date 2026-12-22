// Animation frames never land exactly on the interval.
const TOLERANCE_MS = 4

// Tells which animation frames to draw to stay under a frame rate, whatever the refresh rate of the display.
export class FrameLimiter {
  private readonly interval: number
  private last = Number.NEGATIVE_INFINITY

  constructor(framesPerSecond: number) {
    this.interval = 1000 / framesPerSecond - TOLERANCE_MS
  }

  isDue(time: number): boolean {
    if (time - this.last < this.interval) return false
    this.last = time
    return true
  }
}
