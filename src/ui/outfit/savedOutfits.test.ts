import { describe, expect, it } from 'vitest'
import { wearing } from '../../shared/core/outfit.fixture'
import { keep, readShelf, SAVED_SLOTS } from './savedOutfits'

const saved = (name: string) => ({ name, dress: { outfit: wearing('character-male-b'), color: '#2f6fed' } })

describe('saved outfits', () => {
  it('always offers every slot', () => {
    expect(readShelf(null)).toEqual(Array(SAVED_SLOTS).fill(null))
    expect(readShelf([saved('Bal')])).toHaveLength(SAVED_SLOTS)
  })

  it('keeps what it knows and drops what it does not', () => {
    const shelf = readShelf([
      saved('Bal'),
      'junk',
      { name: 'x' },
      { name: '', dress: { outfit: { silhouette: 'dragon' }, color: '#000000' } },
    ])
    expect(shelf[0]).toEqual(saved('Bal'))
    expect(shelf[1]).toBeNull()
    expect(shelf[2]).toBeNull()
    expect(shelf[3]).toMatchObject({ name: '#4', dress: { color: null } })
  })

  it('changes one slot only', () => {
    const shelf = keep(readShelf([]), 2, saved('Opéra'))
    expect(shelf.map((slot) => slot?.name ?? null)).toEqual([null, null, 'Opéra', null, null])
  })
})
