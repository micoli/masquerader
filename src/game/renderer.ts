import * as THREE from 'three'
import { recordFrame } from '../monitoring/gameMetrics'
import { building, useBuilding } from '../shared/building/building'
import { propOf } from '../shared/building/decor'
import { spawn } from '../shared/building/map'
import type { PlayerInfo, Snapshot, TaskKind } from '../shared/core/types'
import { Manor } from './manor'
import { Performances } from './performances'
import { PlayerMesh } from './playerMesh'
import { ScentTrail } from './scentTrail'
import { ShutDoors } from './shutDoors'
import { StationMarkers } from './stationMarkers'

const VIEW_SIZE = 12
// A portrait phone keeps at least this much of the manor from side to side.
const VIEW_WIDTH = 9
const SHADOW_RANGE = 14
const SUN_OFFSET = new THREE.Vector3(6, 8, -2)
const CAMERA_OFFSET = new THREE.Vector3(14, 14, 14)

export class GameRenderer {
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true })
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
  private readonly sun: THREE.DirectionalLight
  private manor = new Manor()
  private buildingId = building().id
  private readonly markers = new StationMarkers(0xffd60a)
  private readonly alarms = new StationMarkers(0xff3030)
  private readonly performances = new Performances()
  private readonly doors = new ShutDoors()
  private readonly scent = new ScentTrail()
  private readonly meshes = new Map<string, PlayerMesh>()
  private readonly focus = new THREE.Vector3(spawn().x, 0, spawn().y)
  private readonly timer = new THREE.Timer()
  private readonly resizeObserver: ResizeObserver
  private snapshot: Snapshot | null = null
  private taskLabel: (kind: TaskKind, step: number) => string = () => ''

  constructor(private readonly container: HTMLElement) {
    container.appendChild(this.renderer.domElement)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.scene.background = new THREE.Color(0x0d0b14)
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.6)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, {
      left: -SHADOW_RANGE,
      right: SHADOW_RANGE,
      top: SHADOW_RANGE,
      bottom: -SHADOW_RANGE,
      near: 1,
      far: 60,
    })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.03
    this.sun = sun
    this.scene.add(
      new THREE.AmbientLight(0xffffff, 0.9),
      sun,
      sun.target,
      this.manor.group,
      this.markers.group,
      this.alarms.group,
      this.performances.group,
      this.doors.group,
      this.scent.group,
    )
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.resize()
    this.renderer.setAnimationLoop((time) => this.render(time))
  }

  setTaskLabel(label: (kind: TaskKind, step: number) => string): void {
    this.taskLabel = label
  }

  update(snapshot: Snapshot): void {
    this.snapshot = snapshot
    if (snapshot.building !== this.buildingId) this.rebuild(snapshot.building)
  }

  dispose(): void {
    this.resizeObserver.disconnect()
    this.renderer.setAnimationLoop(null)
    this.meshes.forEach((mesh) => mesh.dispose())
    this.manor.dispose()
    this.markers.dispose()
    this.alarms.dispose()
    this.performances.dispose()
    this.doors.dispose()
    this.scent.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }

  private rebuild(id: string): void {
    if (!useBuilding(id)) return
    this.buildingId = id
    this.scene.remove(this.manor.group)
    this.manor.dispose()
    this.manor = new Manor()
    this.scene.add(this.manor.group)
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.container
    if (!clientWidth || !clientHeight) return
    const aspect = clientWidth / clientHeight
    const size = Math.max(VIEW_SIZE, VIEW_WIDTH / aspect)
    this.renderer.setSize(clientWidth, clientHeight)
    Object.assign(this.camera, {
      left: (-size * aspect) / 2,
      right: (size * aspect) / 2,
      top: size / 2,
      bottom: -size / 2,
    })
    this.camera.updateProjectionMatrix()
  }

  private syncMeshes(snapshot: Snapshot, dt: number): void {
    const bodies = snapshot.bodies.map((body) => ({ ...body, key: `body-${body.id}` }))
    const known = new Set([...snapshot.roster.map((p) => p.id), ...bodies.map((b) => b.key)])
    this.meshes.forEach((mesh, id) => {
      if (known.has(id)) return
      this.scene.remove(mesh.group)
      mesh.dispose()
      this.meshes.delete(id)
    })
    snapshot.roster.forEach((info) => {
      const state = snapshot.players.find((p) => p.id === info.id)
      // A disguised player wears the look of the one they copy.
      const look = (state?.disguise && snapshot.roster.find((p) => p.id === state.disguise)) || info
      const mesh = this.dressed(info.id, look)
      if (!state) return mesh.hide()
      mesh.apply(state, dt)
    })
    bodies.forEach((body) => {
      const mesh = this.meshes.get(body.key)
      if (mesh) return mesh.fall(dt)
      const info = snapshot.roster.find((p) => p.id === body.id)
      if (info) this.addMesh(body.key, new PlayerMesh(info)).lie(body)
    })
  }

  // A player who changes their outfit in the lobby, or disguises, gets a new mesh.
  private dressed(id: string, look: PlayerInfo): PlayerMesh {
    const mesh = this.meshes.get(id)
    if (mesh?.wears(look)) return mesh
    if (mesh) {
      this.scene.remove(mesh.group)
      mesh.dispose()
    }
    return this.addMesh(id, new PlayerMesh(look))
  }

  private addMesh(id: string, mesh: PlayerMesh): PlayerMesh {
    this.meshes.set(id, mesh)
    this.scene.add(mesh.group)
    return mesh
  }

  private render(time: number): void {
    this.timer.update(time)
    const dt = this.timer.getDelta()
    recordFrame(dt * 1000)
    if (this.snapshot) this.syncMeshes(this.snapshot, dt)
    const playing = this.snapshot?.phase === 'playing' ? this.snapshot : null
    const marked = playing ?? (this.snapshot?.phase === 'lobby' ? this.snapshot : null)
    const jammed = marked?.sabotage?.kind === 'communications'
    const stations = (jammed ? [] : marked?.tasks)?.flatMap(({ kind, step, station }) =>
      station ? [{ ...propOf(station), label: this.taskLabel(kind, step) }] : [],
    )
    this.markers.sync(stations ?? [], time)
    this.performances.sync(this.snapshot?.players ?? [], time / 1000)
    this.scent.sync(this.snapshot?.trail ?? [])
    this.alarms.sync(marked?.sabotage?.stations.map(propOf) ?? [], time)
    const self = this.snapshot?.players.find((p) => p.id === this.snapshot?.selfId)
    this.manor.animate(time / 1000)
    const room = this.snapshot?.doors?.room ?? null
    this.doors.sync(this.buildingId, room)
    this.manor.light(self && !self.ghost && playing ? self : null, this.snapshot?.sight ?? 0, room)
    if (self) this.focus.lerp(new THREE.Vector3(self.x, 0, self.y), Math.min(1, dt * 10))
    this.sun.target.position.copy(this.focus)
    this.sun.position.copy(this.focus).add(SUN_OFFSET)
    this.camera.position.copy(this.focus).add(CAMERA_OFFSET)
    this.camera.lookAt(this.focus)
    this.renderer.render(this.scene, this.camera)
  }
}
