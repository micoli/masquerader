import * as THREE from 'three'
import type { Building } from '../shared/building/building'
import { insidePolygon } from '../shared/building/geometry'
import { voidsOf } from '../shared/building/voids'
import { closestOnSegment } from '../shared/building/walls'
import type { Point } from '../shared/core/types'
import { capColor } from './wallSkins'

// Keeps the cap from flickering against the top of the walls around it.
const SINK = 0.006

// The part of the top inside one cell, lit like the closest point of the walls around it.
interface Piece {
  rim: Point
  seen?: boolean
  color: THREE.Color
  first: number
  count: number
}

const flat = (loop: Point[]) => loop.map(({ x, y }) => new THREE.Vector2(x, y))

// Keeps the side of a convex polygon where `depth` is positive.
const clip = (polygon: Point[], depth: (p: Point) => number): Point[] =>
  polygon.flatMap((a, i) => {
    const b = polygon[(i + 1) % polygon.length]!
    const da = depth(a)
    const db = depth(b)
    const kept = da >= 0 ? [a] : []
    if (da >= 0 === db >= 0) return kept
    const t = da / (da - db)
    return [...kept, { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }]
  })

const clipToCell = (triangle: Point[], x: number, y: number): Point[] =>
  [(p: Point) => p.x - x, (p: Point) => x + 1 - p.x, (p: Point) => p.y - y, (p: Point) => y + 1 - p.y].reduce(clip, triangle)

const trianglesOf = (outline: Point[], islands: Point[][]): Point[][] => {
  const loops = [outline, ...islands].map(flat)
  const points = loops.flat()
  return THREE.ShapeUtils.triangulateShape(loops[0]!, loops.slice(1)).map((corners) => corners.map((i) => points[i]!))
}

const rimOf = (loops: Point[][], p: Point): Point => {
  const distance = (q: Point) => Math.hypot(q.x - p.x, q.y - p.y)
  return loops
    .flatMap((loop) => loop.map((a, i) => closestOnSegment({ a, b: loop[(i + 1) % loop.length]! }, p)))
    .reduce((best, q) => (distance(q) < distance(best) ? q : best))
}

export class VoidCaps {
  readonly mesh: THREE.Mesh
  private readonly pieces: Piece[] = []
  private readonly colors: THREE.BufferAttribute
  private readonly voids

  constructor(building: Building, height: number) {
    this.voids = voidsOf(building.walls, building.areas)
    const positions: number[] = []
    this.voids.forEach(({ outline, islands }) => {
      trianglesOf(outline, islands).forEach((triangle) => {
        const xs = triangle.map(({ x }) => x)
        const ys = triangle.map(({ y }) => y)
        for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
          for (let x = Math.floor(Math.min(...xs)); x < Math.max(...xs); x++) {
            const cut = clipToCell(triangle, x, y)
            if (cut.length < 3) continue
            const first = positions.length / 3
            for (let i = 1; i + 1 < cut.length; i++) {
              // Wound so that the face looks up.
              const corners = [cut[0]!, cut[i]!, cut[i + 1]!]
              const [a, b, c] = corners as [Point, Point, Point]
              if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0) corners.reverse()
              corners.forEach((p) => {
                positions.push(p.x, height - SINK, p.y)
              })
            }
            this.pieces.push({
              rim: rimOf([outline, ...islands], { x: x + 0.5, y: y + 0.5 }),
              color: capColor(building.wallSkin),
              first,
              count: positions.length / 3 - first,
            })
          }
        }
      })
    })
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute(
      'normal',
      new THREE.Float32BufferAttribute(
        positions.map((_, i) => (i % 3 === 1 ? 1 : 0)),
        3,
      ),
    )
    this.colors = new THREE.Float32BufferAttribute(new Array(positions.length).fill(1), 3)
    geometry.setAttribute('color', this.colors)
    const material = new THREE.MeshStandardMaterial({ vertexColors: true })
    // A lid facing up has no back face for the shadow pass to draw.
    material.shadowSide = THREE.DoubleSide
    this.mesh = new THREE.Mesh(geometry, material)
    this.mesh.receiveShadow = true
    this.mesh.castShadow = height > 0.5
    this.light(() => true, 1)
  }

  covers({ x, y }: Point): boolean {
    return this.voids.some(({ outline }) => insidePolygon(outline, x, y))
  }

  light(isSeen: (point: Point) => boolean, shadow: number): void {
    const color = new THREE.Color()
    this.pieces.forEach((piece) => {
      const seen = isSeen(piece.rim)
      if (seen === piece.seen) return
      piece.seen = seen
      color.copy(piece.color).multiplyScalar(seen ? 1 : shadow)
      for (let i = piece.first; i < piece.first + piece.count; i++) this.colors.setXYZ(i, color.r, color.g, color.b)
      this.colors.needsUpdate = true
    })
  }

  dispose(): void {
    this.mesh.geometry.dispose()
    ;(this.mesh.material as THREE.Material).dispose()
  }
}
