export const GRID = 4
export const MIRRORS = 3

export type Direction = 'N' | 'E' | 'S' | 'W'

export interface Cell {
  x: number
  y: number
}

// The laser enters row `row` from the west; the receiver sits just outside the grid.
export interface Puzzle {
  row: number
  receiver: Cell
  mirrors: Cell[]
  solution: boolean[]
}

const STEP: Record<Direction, Cell> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } }
const SLASH: Record<Direction, Direction> = { E: 'N', N: 'E', W: 'S', S: 'W' }
const BACKSLASH: Record<Direction, Direction> = { E: 'S', S: 'E', W: 'N', N: 'W' }

// A "/" mirror when slash is true, a "\" mirror otherwise.
export const reflect = (direction: Direction, slash: boolean): Direction => (slash ? SLASH : BACKSLASH)[direction]

const inside = ({ x, y }: Cell) => x >= 0 && y >= 0 && x < GRID && y < GRID

const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y

// The beam as the cells where it starts, bends and leaves the grid.
export const trace = ({ row, mirrors }: Pick<Puzzle, 'row' | 'mirrors'>, slashes: boolean[]): Cell[] => {
  let position: Cell = { x: -1, y: row }
  let direction: Direction = 'E'
  const points = [position]
  for (let step = 0; step < GRID * GRID * 4; step++) {
    position = { x: position.x + STEP[direction].x, y: position.y + STEP[direction].y }
    const index = mirrors.findIndex((mirror) => same(mirror, position))
    if (index >= 0) {
      direction = reflect(direction, slashes[index]!)
      points.push(position)
    }
    if (!inside(position)) return [...points, position]
  }
  return points
}

export const reaches = (puzzle: Puzzle, slashes: boolean[]): boolean => same(trace(puzzle, slashes).at(-1)!, puzzle.receiver)

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i)

// Every beam that enters from the west, bends on three mirrors and leaves through the north or the south.
const layouts = (): Puzzle[] =>
  range(0, GRID).flatMap((row) =>
    range(0, GRID).flatMap((column) =>
      (['N', 'S'] as const).flatMap((vertical) =>
        (vertical === 'N' ? range(0, row) : range(row + 1, GRID)).flatMap((turnRow) =>
          (['E', 'W'] as const).flatMap((horizontal) =>
            (horizontal === 'E' ? range(column + 1, GRID) : range(0, column)).flatMap((lastColumn) =>
              (['N', 'S'] as const).map((exit) => {
                const mirrors = [{ x: column, y: row }, { x: column, y: turnRow }, { x: lastColumn, y: turnRow }]
                const solution = [
                  reflect('E', true) === vertical,
                  reflect(vertical, true) === horizontal,
                  reflect(horizontal, true) === exit,
                ]
                const receiver = { x: lastColumn, y: exit === 'N' ? -1 : GRID }
                return { row, receiver, mirrors, solution }
              }),
            ),
          ),
        ),
      ),
    ),
  )

// The start never reaches the receiver, so the player has to turn at least one mirror.
export const randomPuzzle = (random: () => number = Math.random): { puzzle: Puzzle; start: boolean[] } => {
  const all = layouts()
  const puzzle = all[Math.floor(random() * all.length)]!
  let start = puzzle.solution
  while (reaches(puzzle, start)) start = puzzle.mirrors.map(() => random() < 0.5)
  return { puzzle, start }
}
