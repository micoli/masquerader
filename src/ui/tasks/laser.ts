export const GRID = 5
export const MIRRORS = 4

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

const PERPENDICULAR: Record<Direction, Direction[]> = { N: ['E', 'W'], S: ['E', 'W'], E: ['N', 'S'], W: ['N', 'S'] }

const ahead = (from: Cell, direction: Direction): Cell[] => {
  const cells: Cell[] = []
  let cell = { x: from.x + STEP[direction].x, y: from.y + STEP[direction].y }
  while (inside(cell)) {
    cells.push(cell)
    cell = { x: cell.x + STEP[direction].x, y: cell.y + STEP[direction].y }
  }
  return [...cells, cell]
}

// Walks the beam mirror by mirror: each one sits somewhere ahead and sends the beam sideways.
const extend = (row: number, from: Cell, direction: Direction, mirrors: Cell[], solution: boolean[]): Puzzle[] => {
  const cells = ahead(from, direction)
  if (mirrors.length === MIRRORS) return [{ row, receiver: cells.at(-1)!, mirrors, solution }]
  return cells
    .slice(0, -1)
    .flatMap((cell) =>
      mirrors.some((mirror) => same(mirror, cell))
        ? []
        : PERPENDICULAR[direction].flatMap((out) =>
            extend(row, cell, out, [...mirrors, cell], [...solution, reflect(direction, true) === out]),
          ),
    )
}

let layoutsCache: Puzzle[] | undefined

// Every beam from the west that bends once on each mirror, in order, and leaves the grid at the receiver.
const layouts = (): Puzzle[] => {
  layoutsCache ??= Array.from({ length: GRID }, (_, row) => row)
    .flatMap((row) => extend(row, { x: -1, y: row }, 'E', [], []))
    .filter((puzzle) => trace(puzzle, puzzle.solution).length === MIRRORS + 2)
  return layoutsCache
}

// The start never reaches the receiver, so the player has to turn at least one mirror.
export const randomPuzzle = (random: () => number = Math.random): { puzzle: Puzzle; start: boolean[] } => {
  const all = layouts()
  const puzzle = all[Math.floor(random() * all.length)]!
  let start = puzzle.solution
  while (reaches(puzzle, start)) start = puzzle.mirrors.map(() => random() < 0.5)
  return { puzzle, start }
}
