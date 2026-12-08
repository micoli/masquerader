import * as THREE from 'three'
import { isWall, MAP_HEIGHT, MAP_WIDTH, SPAWN } from '../shared/map'
import type { Point } from '../shared/types'
import { canSee } from '../shared/visibility'
import { createVentGrates } from './ventGrates'

const WALL_HEIGHT = 0.9
const FLOOR_COLORS = [new THREE.Color(0x8a5a3b), new THREE.Color(0x7a4e33)]
const WALL_COLOR = new THREE.Color(0xc9b79c)
const SHADOW = 0.18
const BUTTON_HEIGHT = 0.4

interface Tile extends Point {
  color: THREE.Color
}

const cells = Array.from({ length: MAP_WIDTH * MAP_HEIGHT }, (_, i) => ({
  x: i % MAP_WIDTH,
  y: Math.floor(i / MAP_WIDTH),
}))

const bordersFloor = ({ x, y }: Point) =>
  [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => !isWall(x + dx, y + dy)))

const buildTiles = (tiles: Tile[], height: number): THREE.InstancedMesh => {
  const geometry = new THREE.BoxGeometry(1, height, 1)
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial(), tiles.length)
  const matrix = new THREE.Matrix4()
  tiles.forEach(({ x, y, color }, i) => {
    mesh.setMatrixAt(i, matrix.makeTranslation(x + 0.5, height / 2, y + 0.5))
    mesh.setColorAt(i, color)
  })
  return mesh
}

export class Manor {
  readonly group = new THREE.Group()
  private readonly layers: { tiles: Tile[]; mesh: THREE.InstancedMesh }[]
  private viewKey: string | null = null
  private readonly button = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.55, BUTTON_HEIGHT, 20),
    new THREE.MeshStandardMaterial({ color: 0xa4161a }),
  )

  constructor() {
    const floor = cells
      .filter(({ x, y }) => !isWall(x, y))
      .map((cell) => ({ ...cell, color: FLOOR_COLORS[(cell.x + cell.y) % 2] }))
    const walls = cells
      .filter((cell) => isWall(cell.x, cell.y) && bordersFloor(cell))
      .map((cell) => ({ ...cell, color: WALL_COLOR }))
    const floorMesh = buildTiles(floor, 0.1)
    floorMesh.position.y = -0.1
    this.layers = [
      { tiles: floor, mesh: floorMesh },
      { tiles: walls, mesh: buildTiles(walls, WALL_HEIGHT) },
    ]
    this.button.position.set(SPAWN.x, BUTTON_HEIGHT / 2, SPAWN.y)
    this.group.add(createVentGrates(), this.button, ...this.layers.map((layer) => layer.mesh))
  }

  // Without a viewer, the whole manor is lit.
  light(viewer: Point | null, range: number): void {
    const key = viewer ? `${viewer.x.toFixed(1)},${viewer.y.toFixed(1)},${range}` : 'all'
    if (key === this.viewKey) return
    this.viewKey = key
    const color = new THREE.Color()
    this.layers.forEach(({ tiles, mesh }) => {
      tiles.forEach((tile, i) => {
        const seen = !viewer || canSee(viewer, { x: tile.x + 0.5, y: tile.y + 0.5 }, range)
        mesh.setColorAt(i, color.copy(tile.color).multiplyScalar(seen ? 1 : SHADOW))
      })
      mesh.instanceColor!.needsUpdate = true
    })
  }

  dispose(): void {
    this.button.geometry.dispose()
    this.button.material.dispose()
    this.layers.forEach(({ mesh }) => {
      mesh.geometry.dispose()
      ;(mesh.material as THREE.Material).dispose()
      mesh.dispose()
    })
  }
}
