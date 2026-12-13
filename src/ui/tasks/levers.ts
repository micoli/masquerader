export const FIBONACCI = [1, 2, 3, 5, 8, 13, 21]
export const LEVERS_NEEDED = 3
export const MAX_TOTAL = FIBONACCI.reduce((sum, value) => sum + value, 0)

export const total = (pulled: boolean[]) => pulled.reduce((sum, on, index) => (on ? sum + FIBONACCI[index]! : sum), 0)

export const toggle = (pulled: boolean[], lever: number) => pulled.map((on, index) => (index === lever ? !on : on))

const subsets = 1 << FIBONACCI.length

const size = (mask: number) => mask.toString(2).replaceAll('0', '').length

const sumOf = (mask: number) => total(FIBONACCI.map((_, index) => Boolean(mask & (1 << index))))

// How many levers each way of making the amount uses.
export const leverCounts = (amount: number): number[] =>
  Array.from({ length: subsets }, (_, mask) => mask)
    .filter((mask) => sumOf(mask) === amount)
    .map(size)

// The amount to reach: the sum of three levers that no one or two levers can make.
export const randomTarget = (random: () => number = Math.random): number => {
  const order = FIBONACCI.map((value) => ({ value, key: random() })).sort((a, b) => a.key - b.key)
  const amount = order.slice(0, LEVERS_NEEDED).reduce((sum, { value }) => sum + value, 0)
  return Math.min(...leverCounts(amount)) === LEVERS_NEEDED ? amount : randomTarget(random)
}
