import * as THREE from 'three'
import { building } from '../shared/building/building'
import { shutBy } from '../shared/building/doors'
import { isWall, mapHeight, mapWidth } from '../shared/building/map'
import type { Point } from '../shared/core/types'
import { canSee } from '../shared/space/visibility'
import { Props } from './props'
import { wallColor, wallMaterial } from './wallSkins'

const WALL_HEIGHT = 0.9
const FLOOR_COLORS = [new THREE.Color(0x8a5a3b), new THREE.Color(0x7a4e33)]
const SHADOW = 0.18

interface Tile extends Point {
  color: THREE.Color
}

const cellsOfMap = () =>
  Array.from({ length: mapWidth() * mapHeight() }, (_, i) => ({
    x: i % mapWidth(),
    y: Math.floor(i / mapWidth()),
  }))

const bordersFloor = ({ x, y }: Point) =>
  [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => !isWall(x + dx, y + dy)))

const buildTiles = (tiles: Tile[], height: number, material = new THREE.MeshStandardMaterial()): THREE.InstancedMesh => {
  const geometry = new THREE.BoxGeometry(1, height, 1)
  const mesh = new THREE.InstancedMesh(geometry, material, tiles.length)
  mesh.receiveShadow = true
  mesh.castShadow = height > 0.5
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
  private readonly props = new Props(SHADOW)

  constructor() {
    const cells = cellsOfMap()
    const { wallSkin } = building()
    const floor = cells
      .filter(({ x, y }) => !isWall(x, y))
      .map((cell) => ({ ...cell, color: FLOOR_COLORS[(cell.x + cell.y) % 2] }))
    const walls = cells
      .filter((cell) => isWall(cell.x, cell.y) && bordersFloor(cell))
      .map((cell) => ({ ...cell, color: wallColor(wallSkin, cell.x, cell.y) }))
    const floorMesh = buildTiles(floor, 0.1)
    floorMesh.position.y = -0.1
    this.layers = [
      { tiles: floor, mesh: floorMesh },
      { tiles: walls, mesh: buildTiles(walls, WALL_HEIGHT, wallMaterial(wallSkin)) },
    ]
    this.group.add(this.props.group, ...this.layers.map((layer) => layer.mesh))
  }

  // Without a viewer, the whole manor is lit.
  light(viewer: Point | null, range: number, shutRoom: string | null = null): void {
    const key = viewer ? `${viewer.x.toFixed(1)},${viewer.y.toFixed(1)},${range},${shutRoom}` : 'all'
    if (key === this.viewKey) return
    this.viewKey = key
    const shut = shutBy(shutRoom)
    const isSeen = (point: Point) => !viewer || canSee(viewer, point, range, shut)
    this.props.light(isSeen)
    const color = new THREE.Color()
    this.layers.forEach(({ tiles, mesh }) => {
      tiles.forEach((tile, i) => {
        const seen = isSeen({ x: tile.x + 0.5, y: tile.y + 0.5 })
        mesh.setColorAt(i, color.copy(tile.color).multiplyScalar(seen ? 1 : SHADOW))
      })
      mesh.instanceColor!.needsUpdate = true
    })
  }

  animate(time: number): void {
    this.props.animate(time)
  }

  dispose(): void {
    this.props.dispose()
    this.layers.forEach(({ mesh }) => {
      mesh.geometry.dispose()
      ;(mesh.material as THREE.Material).dispose()
      mesh.dispose()
    })
  }
}
