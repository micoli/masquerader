import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { heightInFrame } from './heightInFrame'

describe('heightInFrame', () => {
  it('gives the height that shows where asked, looking down', () => {
    const view = new THREE.PerspectiveCamera(45, 4 / 3, 0.35, 40)
    view.position.set(0, 1.6, 0)
    view.lookAt(0, 0, 3.5)
    view.updateMatrixWorld()
    for (const distance of [1.5, 3, 6]) {
      const point = new THREE.Vector3(0, heightInFrame(view, 0, distance, 0.8), distance)
      expect(point.project(view).y).toBeCloseTo(0.8)
    }
  })
})
