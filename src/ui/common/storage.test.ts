import { beforeEach, describe, expect, it } from 'vitest'
import { UNIVERSES } from '../../shared/building/buildingSchema'
import { READY_MADE_OUTFITS } from '../../shared/core/outfit'
import { wearing } from '../../shared/core/outfit.fixture'
import { loadDress, loadShelf, saveShelf } from './storage'

const memory = new Map<string, string>()

beforeEach(() => {
  memory.clear()
  globalThis.localStorage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => void memory.set(key, value),
  } as Storage
})

describe('the dress kept on the device', () => {
  it('turns the outfit kept before universes into the historical one', () => {
    const outfit = wearing('character-male-c')
    memory.set('dress', JSON.stringify({ outfit, color: '#2f6fed' }))
    const dress = loadDress()
    expect(dress.wardrobe.historical).toEqual(outfit)
    expect(dress.color).toBe('#2f6fed')
    expect(JSON.parse(memory.get('dress')!).wardrobe.historical).toEqual(outfit)
  })

  it('starts the other universes on a ready-made outfit', () => {
    memory.set('dress', JSON.stringify({ outfit: wearing('character-male-c'), color: null }))
    const { wardrobe } = loadDress()
    UNIVERSES.filter((universe) => universe !== 'historical').forEach((universe) =>
      expect(Object.values(READY_MADE_OUTFITS)).toContainEqual(wardrobe[universe]),
    )
  })

  it('keeps a wardrobe it already has', () => {
    const first = loadDress()
    expect(loadDress()).toEqual(first)
  })
})

describe('the shelves kept on the device', () => {
  it('keeps one shelf per universe, the historical one under its old key', () => {
    const shelf = loadShelf('horror')
    saveShelf('horror', [{ name: 'Cultist', dress: { outfit: wearing('character-male-a'), color: null } }, ...shelf.slice(1)])
    expect(loadShelf('horror')[0]?.name).toBe('Cultist')
    expect(loadShelf('science-fiction')[0]).toBeNull()
    saveShelf('historical', loadShelf('historical'))
    expect(memory.has('savedOutfits')).toBe(true)
  })
})
