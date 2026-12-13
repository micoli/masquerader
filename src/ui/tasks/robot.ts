export const GRID = 4
export const MAX_COMMANDS = 8
const WALLS = 4

export type Command = 'forward' | 'left' | 'right'

// Directions turn clockwise: 0 north, 1 east, 2 south, 3 west.
export interface Pose {
  x: number
  y: number
  dir: number
}

export interface Cell {
  x: number
  y: number
}

export interface Puzzle {
  start: Pose
  goal: Cell
  walls: Cell[]
}

const MOVES = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]

const sameCell = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y

const blocked = (cell: Cell, walls: Cell[]) =>
  cell.x < 0 || cell.y < 0 || cell.x >= GRID || cell.y >= GRID || walls.some((wall) => sameCell(wall, cell))

// A step into a wall or off the grid is a crash.
export const step = (pose: Pose, command: Command, walls: Cell[]): Pose | undefined => {
  if (command === 'left') return { ...pose, dir: (pose.dir + 3) % 4 }
  if (command === 'right') return { ...pose, dir: (pose.dir + 1) % 4 }
  const [dx, dy] = MOVES[pose.dir]!
  const next = { x: pose.x + dx!, y: pose.y + dy!, dir: pose.dir }
  return blocked(next, walls) ? undefined : next
}

// The poses after each executed command, stopping at the first crash.
export const run = (puzzle: Puzzle, program: Command[]) => {
  const poses: Pose[] = []
  let pose = puzzle.start
  for (const command of program) {
    const next = step(pose, command, puzzle.walls)
    if (!next) return { poses, crashed: true, reached: false }
    poses.push(next)
    pose = next
  }
  return { poses, crashed: false, reached: sameCell(pose, puzzle.goal) }
}

export const shortest = (puzzle: Puzzle): number | undefined => {
  const key = ({ x, y, dir }: Pose) => `${x},${y},${dir}`
  const seen = new Set([key(puzzle.start)])
  let frontier = [puzzle.start]
  for (let length = 0; frontier.length > 0; length++) {
    if (frontier.some((pose) => sameCell(pose, puzzle.goal))) return length
    const next: Pose[] = []
    for (const pose of frontier) {
      for (const command of ['forward', 'left', 'right'] as const) {
        const after = step(pose, command, puzzle.walls)
        if (!after || seen.has(key(after))) continue
        seen.add(key(after))
        next.push(after)
      }
    }
    frontier = next
  }
  return undefined
}

const randomCell = (random: () => number): Cell => ({ x: Math.floor(random() * GRID), y: Math.floor(random() * GRID) })

// A route of 4 to 7 commands, so the program always fits with a little room to spare.
export const randomPuzzle = (random: () => number = Math.random): Puzzle => {
  for (;;) {
    const start: Pose = { ...randomCell(random), dir: Math.floor(random() * 4) }
    const goal = randomCell(random)
    const walls: Cell[] = []
    while (walls.length < WALLS) {
      const wall = randomCell(random)
      if (sameCell(wall, start) || sameCell(wall, goal) || walls.some((other) => sameCell(other, wall))) continue
      walls.push(wall)
    }
    if (sameCell(start, goal)) continue
    const puzzle = { start, goal, walls }
    const length = shortest(puzzle)
    if (length !== undefined && length >= 4 && length < MAX_COMMANDS) return puzzle
  }
}
