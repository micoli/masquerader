import { describe, expect, it } from 'vitest'
import { handleAt, resized } from './edits'

const rect = { x: 4, y: 4, width: 6, height: 4 }

describe('handleAt', () => {
  it('grabs the border cells only', () => {
    expect(handleAt(rect, { x: 6, y: 5 })).toBeNull()
    expect(handleAt(rect, { x: 4, y: 5 })).toMatchObject({ west: true, east: false })
    expect(handleAt(rect, { x: 9, y: 7 })).toMatchObject({ east: true, south: true })
  })

  it('ignores the sides across a one cell thick rectangle', () => {
    const corridor = { x: 2, y: 3, width: 5, height: 1 }
    expect(handleAt(corridor, { x: 4, y: 3 })).toBeNull()
    expect(handleAt(corridor, { x: 6, y: 3 })).toMatchObject({ east: true, north: false, south: false })
  })
})

describe('resized', () => {
  const none = { west: false, east: false, north: false, south: false }

  it('grows and shrinks from the east edge', () => {
    expect(resized(rect, { ...none, east: true }, { x: 12, y: 5 })).toEqual({ x: 4, y: 4, width: 9, height: 4 })
    expect(resized(rect, { ...none, east: true }, { x: 5, y: 5 })).toEqual({ x: 4, y: 4, width: 2, height: 4 })
  })

  it('moves the west edge and keeps the opposite one', () => {
    expect(resized(rect, { ...none, west: true }, { x: 2, y: 5 })).toEqual({ x: 2, y: 4, width: 8, height: 4 })
  })

  it('keeps one cell when dragged past the opposite edge', () => {
    expect(resized(rect, { ...none, south: true }, { x: 5, y: 0 })).toEqual({ x: 4, y: 4, width: 6, height: 1 })
  })
})
