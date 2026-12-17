import * as THREE from 'three'
import type { WallSkin } from '../shared/building/buildingSchema'
import { wallMaterial } from './wallSkins'

// Indexes the triangles skin by skin, and returns the materials of the groups it makes; `null` is the untextured group.
export const skinGroups = (geometry: THREE.BufferGeometry, indices: Map<WallSkin | null, number[]>): THREE.MeshStandardMaterial[] => {
  geometry.setIndex([...indices.values()].flat())
  let start = 0
  return [...indices].map(([skin, group], i) => {
    geometry.addGroup(start, group.length, i)
    start += group.length
    const material = skin ? wallMaterial(skin) : new THREE.MeshStandardMaterial()
    material.vertexColors = true
    return material
  })
}
