import { describe, expect, it } from 'vitest'
import { SendRate } from './sendRate'

const clocked = () => {
  const clock = { now: 0 }
  return { clock, rate: new SendRate(() => clock.now) }
}

describe('send rate', () => {
  it('starts at the full rate', () => {
    expect(clocked().rate.hz).toBe(30)
  })

  it('slows down at once when the round trip is slow', () => {
    const { clock, rate } = clocked()
    clock.now = 1000
    rate.roundTrip(400)
    expect(rate.hz).toBe(20)
  })

  it('does not drop twice within the cooldown', () => {
    const { clock, rate } = clocked()
    clock.now = 1000
    rate.roundTrip(400)
    clock.now = 1500
    rate.roundTrip(400)
    expect(rate.hz).toBe(20)
  })

  it('never goes under 10 Hz', () => {
    const { clock, rate } = clocked()
    for (let i = 1; i <= 10; i++) {
      clock.now = i * 2000
      rate.roundTrip(900)
    }
    expect(rate.hz).toBe(10)
  })

  it('slows down when updates stay undelivered', () => {
    const { clock, rate } = clocked()
    clock.now = 1000
    rate.held()
    rate.held()
    expect(rate.hz).toBe(30)
    rate.held()
    expect(rate.hz).toBe(20)
  })

  it('speeds up slowly, one step at a time, and only on a healthy link', () => {
    const { clock, rate } = clocked()
    clock.now = 1000
    rate.roundTrip(400)
    clock.now = 3000
    rate.roundTrip(40)
    expect(rate.hz).toBe(20)
    clock.now = 6500
    rate.roundTrip(40)
    expect(rate.hz).toBe(30)
  })

  it('does not speed up while an update is held', () => {
    const { clock, rate } = clocked()
    clock.now = 1000
    rate.roundTrip(400)
    rate.held()
    clock.now = 9000
    rate.roundTrip(40)
    expect(rate.hz).toBe(20)
    rate.delivered()
    rate.roundTrip(40)
    expect(rate.hz).toBe(30)
  })

  it.each([30, 20, 15, 10])('sends %i times a second on regular ticks, whatever the jitter', (hz) => {
    const { clock, rate } = clocked()
    for (let i = 1; rate.hz > hz; i++) {
      clock.now = i * 2000
      rate.roundTrip(900)
    }
    expect(rate.hz).toBe(hz)
    const start = clock.now
    let sent = 0
    for (let tick = 0; tick < 90; tick++) {
      clock.now = start + (tick * 1000) / 30 + (tick % 2 ? 1.5 : -1.5)
      if (!rate.isDue(clock.now)) continue
      rate.markSent(clock.now)
      sent++
    }
    expect(Math.abs(sent - hz * 3)).toBeLessThanOrEqual(2)
  })
})
