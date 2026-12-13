export const RING_COUNT = 3
export const SLOTS = 6
export const MARKS = 3

// A ring is its marked slots, counted clockwise from the top.
export type Ring = boolean[]

// Turning a ring by one step moves every mark to the next slot, clockwise.
export const rotate = (ring: Ring, steps: number): Ring => ring.map((_, slot) => ring[(((slot - steps) % SLOTS) + SLOTS) % SLOTS]!)

const sameRing = (a: Ring, b: Ring) => a.every((mark, slot) => mark === b[slot])

// A ring that looks the same after some turn would make several positions equivalent.
const isAsymmetric = (ring: Ring) =>
  Array.from({ length: SLOTS - 1 }, (_, i) => i + 1).every((steps) => !sameRing(ring, rotate(ring, steps)))

const randomRing = (random: () => number): Ring => {
  const ring: Ring = Array(SLOTS).fill(false)
  const slots = Array.from({ length: SLOTS }, (_, slot) => slot).sort(() => random() - 0.5)
  slots.slice(0, MARKS).forEach((slot) => (ring[slot] = true))
  return isAsymmetric(ring) ? ring : randomRing(random)
}

export const matches = (rings: Ring[], turns: number[], target: number[]): boolean =>
  rings.every((ring, index) => sameRing(rotate(ring, turns[index]!), rotate(ring, target[index]!)))

// Turns are counted in steps of one slot; the start is wrong on every ring.
export const randomPuzzle = (random: () => number = Math.random): { rings: Ring[]; target: number[]; start: number[] } => {
  const rings = Array.from({ length: RING_COUNT }, () => randomRing(random))
  const target = rings.map(() => Math.floor(random() * SLOTS))
  const start = target.map((steps) => (steps + 1 + Math.floor(random() * (SLOTS - 1))) % SLOTS)
  return { rings, target, start }
}

// The ring each button turns, in the order of the buttons: never the ring at the same rank.
export const buttonOrder = (random: () => number = Math.random): number[] => (random() < 0.5 ? [1, 2, 0] : [2, 0, 1])
