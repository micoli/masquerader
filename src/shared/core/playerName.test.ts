import { describe, expect, it } from 'vitest'
import { NAME_LENGTH } from './config'
import { generatePlayerName, NAME_ADJECTIVES, NAME_NOUNS } from './playerName'

describe('generatePlayerName', () => {
  it('combines an adjective and a noun', () => {
    expect(generatePlayerName(() => 0)).toBe(`${NAME_ADJECTIVES[0]} ${NAME_NOUNS[0]}`)
    expect(generatePlayerName(() => 0.999)).toBe(`${NAME_ADJECTIVES.at(-1)} ${NAME_NOUNS.at(-1)}`)
  })

  it('never exceeds the name length', () => {
    for (const adjective of NAME_ADJECTIVES) {
      for (const noun of NAME_NOUNS) {
        expect(`${adjective} ${noun}`.length).toBeLessThanOrEqual(NAME_LENGTH)
      }
    }
  })
})
