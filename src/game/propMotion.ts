import * as THREE from 'three'

// Moves part of a prop; time is in seconds.
export type Motion = (time: number) => void

const DISC_SPEED = 3.5
const PENDULUM_SWING = 0.12
const HAND_STEPS = 60
const PUFFS = 5
const PUFF_PERIOD = 2.4
const PUFF_RISE = 0.7
const PUFF_OPACITY = 0.55
const puffGeometry = new THREE.IcosahedronGeometry(1, 0)

const flicker =
  (flame: THREE.Object3D, seed: number): Motion =>
  (time) => {
    const wave = 0.5 * Math.sin(time * 9 + seed) + 0.3 * Math.sin(time * 23 + seed * 3) + 0.2 * Math.sin(time * 4.3 + seed * 7)
    flame.scale.set(1 - wave * 0.08, 1 + wave * 0.25, 1 - wave * 0.08)
  }

const spin =
  (disc: THREE.Object3D): Motion =>
  (time) => {
    disc.rotation.y = -time * DISC_SPEED
  }

const swing =
  (pendulum: THREE.Object3D): Motion =>
  (time) => {
    pendulum.rotation.z = PENDULUM_SWING * Math.sin(time * Math.PI)
  }

// Ticks once a second, clockwise seen from the front.
const tick =
  (hand: THREE.Object3D): Motion =>
  (time) => {
    hand.rotation.z = (-Math.floor(time) * 2 * Math.PI) / HAND_STEPS
  }

const steam = (marker: THREE.Object3D, seed: number, materials: THREE.Material[]): Motion => {
  const puffs = Array.from({ length: PUFFS }, () => {
    const material = new THREE.MeshStandardMaterial({ color: 0xf2f0ea, flatShading: true, transparent: true, depthWrite: false })
    materials.push(material)
    const puff = new THREE.Mesh(puffGeometry, material)
    marker.add(puff)
    return { puff, material }
  })
  return (time) =>
    puffs.forEach(({ puff, material }, i) => {
      const phase = (time / PUFF_PERIOD + i / PUFFS + seed) % 1
      puff.position.set(0.05 * Math.sin(phase * 4 + i), phase * PUFF_RISE, 0.04 * Math.cos(phase * 3 + i))
      puff.scale.setScalar(0.04 + phase * 0.1)
      puff.rotation.y = phase * 2
      material.opacity = PUFF_OPACITY * Math.sin(phase * Math.PI)
    })
}

// Animates the nodes the props script names flame, disc, pendulum, hand and steam; steam materials are pushed to `materials` for disposal.
export const motionsOf = (object: THREE.Object3D, materials: THREE.Material[]): Motion[] => {
  const motions: Motion[] = []
  object.traverse((node) => {
    const seed = Math.random() * 100
    if (node.name.startsWith('flame')) motions.push(flicker(node, seed))
    if (node.name.startsWith('disc')) motions.push(spin(node))
    if (node.name.startsWith('pendulum')) motions.push(swing(node))
    if (node.name.startsWith('hand')) motions.push(tick(node))
    if (node.name.startsWith('steam')) motions.push(steam(node, seed % 1, materials))
  })
  return motions
}
