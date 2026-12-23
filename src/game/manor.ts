import * as THREE from 'three'
import { type Building, CAMERA_LIFT, CAMERA_MODEL, isWall } from '../shared/building/building'
import type { FloorTexture, WallSkin } from '../shared/building/buildingSchema'
import { headingOf } from '../shared/building/cameras'
import { shutBy } from '../shared/building/doors'
import { cellIn } from '../shared/building/geometry'
import type { Point } from '../shared/core/types'
import { canSee } from '../shared/space/visibility'
import { floorTexture } from './floorSkins'
import { ObliqueWalls } from './obliqueWalls'
import { Props } from './props'
import { VoidCaps } from './voidCaps'
import { wallSkinAt } from './wallSkinAt'
import { capColor, floorColor, wallColor, wallMaterial } from './wallSkins'

const WALL_HEIGHT = 0.9
const SHADOW = 0.18
const LID_HEIGHT = 0.004
// Keeps the lids from flickering against the top of the wall cubes and of the oblique walls.
const LID_LIFT = 0.01
const WHITE = new THREE.Color(0xffffff)
// Sides before corners.
const NEIGHBOURS = [
  [0, -1],
  [-1, 0],
  [1, 0],
  [0, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
].map(([x, y]) => ({ x: x!, y: y! }))

// A cell: its centre is (x + 0.5, y + 0.5).
interface Tile extends Point {
  color: THREE.Color
}

interface Layer {
  tiles: (Tile & { centre: Point; seen?: boolean })[]
  mesh: THREE.InstancedMesh
}

const layerOf = (tiles: Tile[], mesh: THREE.InstancedMesh): Layer => ({
  tiles: tiles.map((tile) => ({ ...tile, centre: { x: tile.x + 0.5, y: tile.y + 0.5 } })),
  mesh,
})

const cellsOf = ({ width, height }: Building) =>
  Array.from({ length: width * height }, (_, i) => ({
    x: i % width,
    y: Math.floor(i / width),
  }))

const bordersFloor = (building: Building, { x, y }: Point) =>
  [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => !isWall(building, x + dx, y + dy)))

const buildTiles = (tiles: Tile[], height: number, material = new THREE.MeshStandardMaterial()): THREE.InstancedMesh => {
  const geometry = new THREE.BoxGeometry(1, height, 1)
  const mesh = new THREE.InstancedMesh(geometry, material, tiles.length)
  mesh.receiveShadow = true
  mesh.castShadow = height > 0.5
  const matrix = new THREE.Matrix4()
  tiles.forEach(({ x, y, color }, i) => {
    matrix.makeTranslation(x + 0.5, height / 2, y + 0.5)
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, color)
  })
  return mesh
}

export class Manor {
  readonly group = new THREE.Group()
  private readonly layers: Layer[]
  private viewKey: string | null = null
  private readonly props: Props
  private readonly oblique: ObliqueWalls
  private readonly caps: VoidCaps
  // The warning light of each camera.
  private readonly lamps = new THREE.Group()
  private watched: number[] = []

  constructor(
    private readonly building: Building,
    private readonly shadow = SHADOW,
  ) {
    this.props = new Props(shadow, building.props)
    const cells = cellsOf(building)
    const { wallSkin } = building
    const floors = new Map<FloorTexture | undefined, Tile[]>()
    cells
      .filter(({ x, y }) => !isWall(building, x, y))
      .forEach((cell) => {
        const texture = building.areas.find((area) => cellIn(area, cell.x, cell.y))?.floor
        const color = texture ? WHITE : floorColor(wallSkin, cell.x, cell.y)
        floors.set(texture, [...(floors.get(texture) ?? []), { ...cell, color }])
      })
    this.oblique = new ObliqueWalls(building, WALL_HEIGHT)
    this.caps = new VoidCaps(building, WALL_HEIGHT)
    const walls = cells
      .filter((cell) => isWall(building, cell.x, cell.y) && bordersFloor(building, cell))
      .filter((cell) => !this.oblique.covers({ x: cell.x + 0.5, y: cell.y + 0.5 }))
      .filter((cell) => !this.caps.covers({ x: cell.x + 0.5, y: cell.y + 0.5 }))
    const wallTiles = new Map<WallSkin, Tile[]>()
    walls.forEach((cell) => {
      const beside = NEIGHBOURS.map((step) => ({ x: cell.x + step.x, y: cell.y + step.y })).find(({ x, y }) => !isWall(building, x, y))!
      const skin = wallSkinAt(building, { x: beside.x + 0.5, y: beside.y + 0.5 })
      wallTiles.set(skin, [...(wallTiles.get(skin) ?? []), { ...cell, color: wallColor(skin, cell.x, cell.y) }])
    })
    const wallLayers = [...wallTiles].map(([skin, tiles]) => layerOf(tiles, buildTiles(tiles, WALL_HEIGHT, wallMaterial(skin))))
    const floorLayers = [...floors].map(([texture, tiles]) => {
      const mesh = buildTiles(tiles, 0.1, new THREE.MeshStandardMaterial({ map: texture ? floorTexture(texture) : null }))
      mesh.position.y = -0.1
      return layerOf(tiles, mesh)
    })
    const lids = walls.map((cell) => ({ ...cell, color: capColor(wallSkin) }))
    const lidMesh = buildTiles(lids, LID_HEIGHT)
    lidMesh.position.y = WALL_HEIGHT - LID_HEIGHT / 2 + LID_LIFT
    this.layers = [...floorLayers, ...wallLayers, layerOf(lids, lidMesh)]
    const lamp = new THREE.SphereGeometry(0.07, 8, 6)
    const glow = new THREE.MeshBasicMaterial({ color: 0xff2b2b })
    building.cameras.forEach(({ x, y }) => {
      const mesh = new THREE.Mesh(lamp, glow)
      mesh.position.set(x, CAMERA_LIFT + 0.22, y)
      mesh.visible = false
      this.lamps.add(mesh)
    })
    this.group.add(this.lamps, this.props.group, this.oblique.mesh, this.caps.mesh, ...this.layers.map((layer) => layer.mesh))
  }

  setWatched(watched: number[]): void {
    if (watched.join() === this.watched.join()) return
    this.watched = watched
    this.viewKey = null
  }

  // Without a viewer, the whole manor is lit.
  light(viewer: Point | null, range: number, shutRoom: string | null = null, melted: number[] = []): void {
    const key = viewer ? `${viewer.x.toFixed(1)},${viewer.y.toFixed(1)},${range},${shutRoom},${melted.length}` : 'all'
    if (key === this.viewKey) return
    this.viewKey = key
    const shut = new Set([...shutBy(shutRoom, this.building)].filter((cell) => !melted.includes(cell)))
    this.paint((point) => !viewer || canSee(this.building, viewer, point, range, shut))
  }

  // Lights what `isSeen` accepts; the key tells when that has changed. Each spot is always asked about with the same object.
  lightWhere(key: string, isSeen: (point: Point) => boolean): void {
    if (key === this.viewKey) return
    this.viewKey = key
    this.paint(isSeen)
  }

  private paint(isSeen: (point: Point) => boolean): void {
    this.lamps.children.forEach(
      (lamp, i) => (lamp.visible = this.watched.includes(this.building.cameras[i]!.index) && isSeen(this.building.cameras[i]!)),
    )
    this.props.light(isSeen)
    this.oblique.light(isSeen, this.shadow)
    this.caps.light(isSeen, this.shadow)
    const color = new THREE.Color()
    this.layers.forEach(({ tiles, mesh }) => {
      tiles.forEach((tile, i) => {
        const seen = isSeen(tile.centre)
        if (seen === tile.seen) return
        tile.seen = seen
        mesh.setColorAt(i, color.copy(tile.color).multiplyScalar(seen ? 1 : this.shadow))
        mesh.instanceColor!.needsUpdate = true
      })
    })
  }

  // The time in seconds drives the props, the host's clock the cameras.
  animate(time: number, clock: number): void {
    this.building.cameras.forEach((camera) => this.props.aim(CAMERA_MODEL, camera, headingOf(camera, clock)))
    this.props.animate(time)
  }

  dispose(): void {
    this.props.dispose()
    const lamp = this.lamps.children[0] as THREE.Mesh | undefined
    lamp?.geometry.dispose()
    ;(lamp?.material as THREE.Material | undefined)?.dispose()
    this.oblique.dispose()
    this.caps.dispose()
    this.layers.forEach(({ mesh }) => {
      mesh.geometry.dispose()
      ;(mesh.material as THREE.Material).dispose()
      mesh.dispose()
    })
  }
}
