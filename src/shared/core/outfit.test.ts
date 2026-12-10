import { describe, expect, it } from 'vitest'
import { BOT_NAMES, COLORS, SILHOUETTES } from './identity'
import { READY_MADE_OUTFITS, sanitizeColor, sanitizeOutfit } from './outfit'

const fallback = { silhouette: SILHOUETTES[0] }

describe('outfit', () => {
  it('keeps a known silhouette', () => {
    expect(sanitizeOutfit({ silhouette: SILHOUETTES[3] }, fallback)).toEqual({ silhouette: SILHOUETTES[3] })
  })

  it('falls back on anything it does not know', () => {
    expect(sanitizeOutfit({ silhouette: 'dragon' }, fallback)).toEqual(fallback)
    expect(sanitizeOutfit('hat', fallback)).toEqual(fallback)
    expect(sanitizeOutfit(null, fallback)).toEqual(fallback)
  })

  it('accepts only the colours of the game, or no preference', () => {
    expect(sanitizeColor(COLORS[2])).toBe(COLORS[2])
    expect(sanitizeColor('#123456')).toBeNull()
    expect(sanitizeColor(undefined)).toBeNull()
  })

  it('has a valid ready-made outfit for every bot name', () => {
    BOT_NAMES.forEach((name) => expect(SILHOUETTES).toContain(READY_MADE_OUTFITS[name].silhouette))
  })
})
