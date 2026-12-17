import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { type Handle, pointsOfShape, rectAt, resized, type Selection, shapeAt, snapHalf } from './edits'
import { movedVertex, resizedRect } from './follow'
import { existingPoints, stopAhead } from './magnet'

const hundredth = (n: number) => Math.round(n * 100) / 100

// An arrow key on a selected vertex: it goes to the next line of the grid (the half cell grid with Shift) or to the
// coordinate of an existing point it lines up with, whichever comes first, on each axis.
export const nudgedVertex = (
  b: BuildingJson,
  selection: Selection,
  index: number,
  arrow: { x: number; y: number },
  half: boolean,
  halfOnly = false,
  weld = true,
): BuildingJson => {
  const shape = shapeAt(b, selection)
  const vertex = shape && pointsOfShape(shape)[index]
  if (!vertex) return b
  const step = half ? 0.5 : 1
  const others = existingPoints(b).filter(([x, y]) => x !== vertex[0] || y !== vertex[1])
  const along = (axis: 0 | 1) =>
    arrow[axis ? 'y' : 'x']
      ? hundredth(
          vertex[axis] +
            stopAhead(
              vertex[axis],
              others.map((point) => point[axis]).filter((value) => !halfOnly || snapHalf(value) === value),
              arrow[axis ? 'y' : 'x'] > 0 ? 1 : -1,
              step,
            ),
        )
      : vertex[axis]
  return movedVertex(b, selection, index, { x: along(0), y: along(1), exact: true }, weld)
}

// An arrow key on a selected handle of a rectangle: the sides it holds go to the next line of the grid or to the
// coordinate of an existing point, whichever comes first.
export const nudgedHandle = (
  b: BuildingJson,
  selection: Selection,
  handle: Handle,
  arrow: { x: number; y: number },
  half: boolean,
  halfOnly = false,
  weld = true,
): BuildingJson => {
  const rect = rectAt(b, selection)
  if (!rect) return b
  const step = half ? 0.5 : 1
  const sides = { x: [rect.x, rect.x + rect.width], y: [rect.y, rect.y + rect.height] }
  const along = (axis: 'x' | 'y', held: boolean, low: boolean): number | undefined => {
    if (!held || !arrow[axis]) return undefined
    const current = sides[axis][low ? 0 : 1]!
    const stops = existingPoints(b)
      .map((point) => point[axis === 'x' ? 0 : 1])
      .filter((value) => !sides[axis].includes(value) && (!halfOnly || snapHalf(value) === value))
    return hundredth(current + stopAhead(current, stops, arrow[axis] > 0 ? 1 : -1, step))
  }
  const x = along('x', handle.west || handle.east, handle.west)
  const y = along('y', handle.north || handle.south, handle.north)
  if (x === undefined && y === undefined) return b
  const held = { x: handle.west ? rect.x : rect.x + rect.width, y: handle.north ? rect.y : rect.y + rect.height }
  return resizedRect(b, selection, resized(rect, handle, { x: x ?? held.x, y: y ?? held.y }), weld)
}
