export const SYMBOL_COUNT = 8
export const WHEEL_COUNT = 4

// A code lists the symbol index shown by each wheel.
export const cycle = (code: number[], wheel: number): number[] =>
  code.map((symbol, index) => (index === wheel ? (symbol + 1) % SYMBOL_COUNT : symbol))

// The symbol that just left the window and the one that comes next.
export const around = (symbol: number) => ({ before: (symbol + SYMBOL_COUNT - 1) % SYMBOL_COUNT, after: (symbol + 1) % SYMBOL_COUNT })

export const matches = (code: number[], target: number[]) => code.every((symbol, index) => symbol === target[index])

const draw = (random: () => number) => Math.floor(random() * SYMBOL_COUNT)

// Every wheel starts on a different symbol than the target.
export const randomPuzzle = (random: () => number = Math.random) => {
  const target = Array.from({ length: WHEEL_COUNT }, () => draw(random))
  const start = target.map((symbol) => (symbol + 1 + Math.floor(random() * (SYMBOL_COUNT - 1))) % SYMBOL_COUNT)
  return { target, start }
}
