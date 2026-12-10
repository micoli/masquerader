import { wearing } from './outfit.fixture'
import { describe, expect, it } from 'vitest'
import { BOT_NAMES, COLORS, SILHOUETTES } from './identity'
import { READY_MADE_OUTFITS, sanitizeColor, sanitizeOutfit, TINT_IDS } from './outfit'

const fallback = wearing(SILHOUETTES[0])

describe('outfit', () => {
  it('keeps a known silhouette', () => {
    expect(sanitizeOutfit(wearing(SILHOUETTES[3]), fallback)).toEqual(wearing(SILHOUETTES[3]))
  })

  it('falls back on anything it does not know', () => {
    expect(sanitizeOutfit(wearing('dragon'), fallback)).toEqual(fallback)
    expect(sanitizeOutfit('hat', fallback)).toEqual(fallback)
    expect(sanitizeOutfit(null, fallback)).toEqual(fallback)
  })

  it('falls back on an unknown mask', () => {
    expect(sanitizeOutfit({ ...wearing(SILHOUETTES[3]), mask: 'helmet' }, fallback).mask).toBe(fallback.mask)
  })

  it('keeps an empty slot empty, and falls back only on an unknown accessory', () => {
    const fallback = { ...wearing(SILHOUETTES[0]), hat: 'tricorn', cape: 'long' }
    const asked = { ...wearing(SILHOUETTES[3]), hat: null, cape: 'cloak' }
    expect(sanitizeOutfit(asked, fallback)).toMatchObject({ hat: null, cape: 'long' })
  })

  it('falls back tint by tint', () => {
    const asked = { ...wearing(SILHOUETTES[3]), tints: { main: TINT_IDS[5], second: 'rainbow' } }
    expect(sanitizeOutfit(asked, fallback).tints).toEqual({ main: TINT_IDS[5], second: fallback.tints.second })
  })

  it('accepts only the colours of the game, or no preference', () => {
    expect(sanitizeColor(COLORS[2])).toBe(COLORS[2])
    expect(sanitizeColor('#123456')).toBeNull()
    expect(sanitizeColor(undefined)).toBeNull()
  })

  it('has a valid ready-made outfit for every bot name', () => {
    BOT_NAMES.forEach((name) => {
      const outfit = READY_MADE_OUTFITS[name]
      expect(sanitizeOutfit(outfit, wearing('none'))).toEqual(outfit)
    })
  })
})
