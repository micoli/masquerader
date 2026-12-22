import * as THREE from 'three'

const low = new THREE.Vector3()
const high = new THREE.Vector3()

// The height above (x, z) that shows at `top` of the picture, 1 being its upper edge.
export const heightInFrame = (view: THREE.PerspectiveCamera, x: number, z: number, top: number): number => {
  const slope = top * Math.tan(THREE.MathUtils.degToRad(view.fov) / 2)
  low.set(x, 0, z).applyMatrix4(view.matrixWorldInverse)
  high.set(x, 1, z).applyMatrix4(view.matrixWorldInverse)
  const below = low.y + slope * low.z
  return below / (below - (high.y + slope * high.z))
}
