import { describe, expect, it } from 'vitest'
import { Bot } from './bot'

describe('bot', () => {
  it('keeps its sighting log after a meeting but not after a round', () => {
    const bot = new Bot(() => 0)
    bot.trail.note('a', { room: 'hall' }, 0)
    bot.adjourn(false)
    expect(bot.trail.of('a')).toHaveLength(1)
    bot.forget()
    expect(bot.trail.of('a')).toEqual([])
  })
})
