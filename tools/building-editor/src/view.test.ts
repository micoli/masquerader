import { describe, expect, it } from 'vitest'
import { fitted, MAX_ZOOM, MIN_ZOOM, mapPoint, pannedBy, zoomedAt } from './view'

const view = { zoom: 1, x: 40, y: 20 }

describe('view', () => {
  it('keeps the point under the cursor in place when zooming', () => {
    const [px, py] = [200, 120]
    const before = mapPoint(view, px, py, 24)
    const after = mapPoint(zoomedAt(view, 2, px, py), px, py, 24)
    expect(after.x).toBeCloseTo(before.x)
    expect(after.y).toBeCloseTo(before.y)
  })

  it('stays between the zoom limits', () => {
    expect(zoomedAt(view, 100, 0, 0).zoom).toBe(MAX_ZOOM)
    expect(zoomedAt(view, 0.001, 0, 0).zoom).toBe(MIN_ZOOM)
  })

  it('pans by a number of pixels', () => {
    expect(pannedBy(view, 5, -10)).toEqual({ zoom: 1, x: 45, y: 10 })
  })

  it('fits and centres a building', () => {
    const fit = fitted({ width: 960, height: 720 }, { width: 800, height: 600 }, 0)
    expect(fit.zoom).toBeCloseTo(600 / 720)
    expect(fit.y).toBeCloseTo(0)
    expect(fit.x).toBeCloseTo((800 - 960 * fit.zoom) / 2)
  })
})
