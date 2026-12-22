import * as THREE from 'three'
import type { Building } from '../shared/building/building'
import type { WallSkin } from '../shared/building/buildingSchema'
import { contains } from '../shared/building/geometry'
import { distanceToSegment, type Segment } from '../shared/building/walls'
import type { Point } from '../shared/core/types'
import { skinGroups } from './skinGroups'
import { wallSkinAt } from './wallSkinAt'
import { capColor, wallColor } from './wallSkins'

const HALF = 0.5
const PROBE = 0.05
const COVER = 1.5
const MAX_MITER = 3
const EPSILON = 1e-6
const VERTICES_PER_FACE = 4
// Walls drawn over one another share their top; each one sits a hair higher than the previous so that the last one wins everywhere.
const TOP_STEP = 0.0001

interface Oblique extends Segment {
  normal: Point
  innerA: Point
  innerB: Point
  outerA: Point
  outerB: Point
}

interface Piece {
  centre: Point
  seen?: boolean
  color: THREE.Color
  first: number
}

const same = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y) < EPSILON

const outwardNormal = (building: Building, { a, b }: Segment): Point => {
  const length = Math.hypot(b.x - a.x, b.y - a.y)
  const normal = { x: -(b.y - a.y) / length, y: (b.x - a.x) / length }
  const probe = { x: (a.x + b.x) / 2 + normal.x * 0.05, y: (a.y + b.y) / 2 + normal.y * 0.05 }
  const towardsFloor = building.areas.some((area) => contains(area, probe.x, probe.y))
  return towardsFloor ? { x: -normal.x, y: -normal.y } : normal
}

// One side of the wall at a vertex, `side` being 1 for the outer side and -1 for the inner one:
// where it meets the same side of the next oblique wall.
const corner = (vertex: Point, own: Point, neighbour: Point | undefined, side: number): Point => {
  const offset = side * HALF
  const plain = { x: vertex.x + own.x * offset, y: vertex.y + own.y * offset }
  if (!neighbour) return plain
  const scale = 1 + own.x * neighbour.x + own.y * neighbour.y
  if (scale < EPSILON) return plain
  const reach = { x: ((own.x + neighbour.x) / scale) * offset, y: ((own.y + neighbour.y) / scale) * offset }
  if (Math.hypot(reach.x, reach.y) > MAX_MITER * HALF) return plain
  return { x: vertex.x + reach.x, y: vertex.y + reach.y }
}

const obliquesOf = (building: Building): Oblique[] => {
  const walls = building.walls.filter(({ thick }) => thick).map((wall) => ({ wall, normal: outwardNormal(building, wall) }))
  const neighbourAt = (own: Segment, vertex: Point) =>
    walls.find(({ wall }) => wall !== own && (same(wall.a, vertex) || same(wall.b, vertex)))?.normal
  return walls.map(({ wall, normal }) => ({
    ...wall,
    normal,
    innerA: corner(wall.a, normal, neighbourAt(wall, wall.a), -1),
    innerB: corner(wall.b, normal, neighbourAt(wall, wall.b), -1),
    outerA: corner(wall.a, normal, neighbourAt(wall, wall.a), 1),
    outerB: corner(wall.b, normal, neighbourAt(wall, wall.b), 1),
  }))
}

const lerp = (p: Point, q: Point, t: number): Point => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t })

export class ObliqueWalls {
  readonly mesh: THREE.Mesh
  private readonly pieces: Piece[] = []
  private readonly colors: THREE.BufferAttribute
  private readonly walls: Oblique[]

  constructor(
    building: Building,
    private readonly height: number,
  ) {
    this.walls = obliquesOf(building)
    const positions: number[] = []
    const normals: number[] = []
    const uvs: number[] = []
    const indices = new Map<WallSkin | null, number[]>()

    const quad = (
      skin: WallSkin | null,
      centre: Point,
      corners: [number, number, number][],
      normal: [number, number, number],
      uv: [number, number][],
    ) => {
      const base = positions.length / 3
      const color = skin
        ? wallColor(skin, Math.max(0, Math.floor(centre.x)), Math.max(0, Math.floor(centre.y)))
        : capColor(building.wallSkin)
      this.pieces.push({ centre, color, first: base })
      const group = indices.get(skin) ?? []
      indices.set(skin, group)
      corners.forEach((corner, i) => {
        positions.push(...corner)
        normals.push(...normal)
        uvs.push(...uv[i]!)
      })
      const [p0, p1, p2] = corners.map((corner) => new THREE.Vector3(...corner))
      const facing = new THREE.Vector3()
        .subVectors(p1!, p0!)
        .cross(new THREE.Vector3().subVectors(p2!, p0!))
        .dot(new THREE.Vector3(...normal))
      if (facing > 0) group.push(base, base + 1, base + 2, base, base + 2, base + 3)
      else group.push(base, base + 2, base + 1, base, base + 3, base + 2)
    }

    this.walls.forEach(({ a, b, normal, innerA, innerB, outerA, outerB }, index) => {
      const topY = this.height + index * TOP_STEP
      const length = Math.hypot(b.x - a.x, b.y - a.y)
      const count = Math.ceil(length)
      for (let i = 0; i < count; i++) {
        const t0 = i / count
        const t1 = (i + 1) / count
        const inner0 = lerp(innerA, innerB, t0)
        const inner1 = lerp(innerA, innerB, t1)
        const outer0 = lerp(outerA, outerB, t0)
        const outer1 = lerp(outerA, outerB, t1)
        const centre = lerp(a, b, (t0 + t1) / 2)
        const skinOn = (side: number) =>
          wallSkinAt(building, { x: centre.x + normal.x * side * PROBE, y: centre.y + normal.y * side * PROBE })
        const skin = skinOn(-1)
        // The outer face of a wall between two rooms takes the skin of the room it faces.
        const beyond = { x: centre.x + normal.x * PROBE, y: centre.y + normal.y * PROBE }
        const outer = building.areas.some((area) => contains(area, beyond.x, beyond.y)) ? skinOn(1) : skin
        const top = (p: Point): [number, number, number] => [p.x, topY, p.y]
        const foot = (p: Point): [number, number, number] => [p.x, 0, p.y]
        quad(
          null,
          centre,
          [top(inner0), top(inner1), top(outer1), top(outer0)],
          [0, 1, 0],
          [inner0, inner1, outer1, outer0].map((p) => [p.x, p.y]),
        )
        const along = [t0 * length, t1 * length]
        quad(
          skin,
          centre,
          [top(inner0), top(inner1), foot(inner1), foot(inner0)],
          [-normal.x, 0, -normal.y],
          [
            [along[0]!, 0],
            [along[1]!, 0],
            [along[1]!, 1],
            [along[0]!, 1],
          ],
        )
        quad(
          outer,
          centre,
          [top(outer0), top(outer1), foot(outer1), foot(outer0)],
          [normal.x, 0, normal.y],
          [
            [along[0]!, 0],
            [along[1]!, 0],
            [along[1]!, 1],
            [along[0]!, 1],
          ],
        )
      }
    })

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    this.colors = new THREE.Float32BufferAttribute(new Array(positions.length).fill(1), 3)
    geometry.setAttribute('color', this.colors)
    this.mesh = new THREE.Mesh(geometry, skinGroups(geometry, indices))
    this.mesh.receiveShadow = true
    this.mesh.castShadow = this.height > 0.5
    this.paint(() => true, 1)
  }

  // Whether a point lies in the band of an oblique wall, so that the cube of its cell is not drawn.
  covers(point: Point): boolean {
    return this.walls.some((wall) => distanceToSegment(wall, point) < COVER)
  }

  light(isSeen: (point: Point) => boolean, shadow: number): void {
    this.paint(isSeen, shadow)
  }

  dispose(): void {
    this.mesh.geometry.dispose()
    ;(this.mesh.material as THREE.Material[]).forEach((material) => material.dispose())
  }

  private paint(isSeen: (point: Point) => boolean, shadow: number): void {
    const color = new THREE.Color()
    this.pieces.forEach((piece) => {
      const seen = isSeen(piece.centre)
      if (seen === piece.seen) return
      piece.seen = seen
      color.copy(piece.color).multiplyScalar(seen ? 1 : shadow)
      for (let i = 0; i < VERTICES_PER_FACE; i++) this.colors.setXYZ(piece.first + i, color.r, color.g, color.b)
      this.colors.needsUpdate = true
    })
  }
}
