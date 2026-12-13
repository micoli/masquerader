export const VIAL_COUNT = 5
export const CAPACITY = 3
export const COLOR_COUNT = 3

// A vial lists its colours from the bottom to the top.
export type Vial = number[]

const topRun = (vial: Vial) => {
  const top = vial.at(-1)
  if (top === undefined) return 0
  let run = 0
  while (vial[vial.length - 1 - run] === top) run++
  return run
}

// Pours the top colour of one vial onto another that is empty or topped with the same colour.
export const pour = (vials: Vial[], from: number, to: number): Vial[] | undefined => {
  if (from === to) return undefined
  const source = vials[from]!
  const target = vials[to]!
  const colour = source.at(-1)
  if (colour === undefined) return undefined
  if (target.length > 0 && target.at(-1) !== colour) return undefined
  const amount = Math.min(topRun(source), CAPACITY - target.length)
  if (amount === 0) return undefined
  return vials.map((vial, index) => {
    if (index === from) return vial.slice(0, vial.length - amount)
    if (index === to) return [...vial, ...Array<number>(amount).fill(colour)]
    return vial
  })
}

export const isSolved = (vials: Vial[]) =>
  vials.every((vial) => vial.length === 0 || (vial.length === CAPACITY && vial.every((colour) => colour === vial[0])))

const key = (vials: Vial[]) => vials.map((vial) => vial.join('')).join('|')

export const solvable = (start: Vial[]): boolean => {
  const seen = new Set([key(start)])
  const queue = [start]
  while (queue.length > 0) {
    const state = queue.pop()!
    if (isSolved(state)) return true
    for (let from = 0; from < state.length; from++) {
      for (let to = 0; to < state.length; to++) {
        const next = pour(state, from, to)
        if (!next || seen.has(key(next))) continue
        seen.add(key(next))
        queue.push(next)
      }
    }
  }
  return false
}

const shuffled = (random: () => number): Vial[] => {
  const units = Array.from({ length: COLOR_COUNT * CAPACITY }, (_, index) => index % COLOR_COUNT)
  for (let i = units.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[units[i], units[j]] = [units[j]!, units[i]!]
  }
  const vials = Array.from({ length: COLOR_COUNT }, (_, index) => units.slice(index * CAPACITY, (index + 1) * CAPACITY))
  return [...vials, ...Array.from({ length: VIAL_COUNT - COLOR_COUNT }, (): Vial => [])]
}

// Three full vials of mixed colours and two empty ones, drawn again until it is unsolved yet winnable.
export const randomPuzzle = (random: () => number = Math.random): Vial[] => {
  for (;;) {
    const vials = shuffled(random)
    if (!isSolved(vials) && solvable(vials)) return vials
  }
}
