import * as THREE from 'three'

export const VIEW_SIZE = 12
// A portrait phone keeps at least this much of the manor from side to side.
export const VIEW_WIDTH = 9
export const CAMERA_OFFSET = new THREE.Vector3(14, 14, 14)

export const viewSizeAt = (aspect: number): number => Math.max(VIEW_SIZE, VIEW_WIDTH / aspect)
