import { describe, expect, it } from 'vitest'
import { wallSkinAt } from './wallSkinAt'

const building = {
  wallSkin: 'plaster' as const,
  areas: [
    { x: 0, y: 0, width: 4, height: 4, walls: 'brick' as const },
    { x: 6, y: 0, width: 4, height: 4 },
  ],
}

describe('wallSkinAt', () => {
  it('takes the skin of the area, outline included', () => {
    expect(wallSkinAt(building, { x: 2, y: 2 })).toBe('brick')
    expect(wallSkinAt(building, { x: 4, y: 2 })).toBe('brick')
  })

  it('falls back to the skin of the building', () => {
    expect(wallSkinAt(building, { x: 8, y: 2 })).toBe('plaster')
    expect(wallSkinAt(building, { x: 20, y: 20 })).toBe('plaster')
  })
})
