import * as THREE from 'three'
import { propOf } from '../shared/decor'
import { SPAWN } from '../shared/map'
import type { Snapshot, TaskKind } from '../shared/types'
import { Manor } from './manor'
import { PlayerMesh } from './playerMesh'
import { StationMarkers } from './stationMarkers'

const VIEW_SIZE = 12
// A portrait phone keeps at least this much of the manor from side to side.
const VIEW_WIDTH = 9
const CAMERA_OFFSET = new THREE.Vector3(14, 14, 14)

export class GameRenderer {
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true })
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
  private readonly manor = new Manor()
  private readonly markers = new StationMarkers(0xffd60a)
  private readonly alarms = new StationMarkers(0xff3030)
  private readonly meshes = new Map<string, PlayerMesh>()
  private readonly focus = new THREE.Vector3(SPAWN.x, 0, SPAWN.y)
  private readonly timer = new THREE.Timer()
  private readonly resizeObserver: ResizeObserver
  private snapshot: Snapshot | null = null
  private taskNames: Record<TaskKind, string> = { wires: '', swipe: '', keypad: '', targets: '', transfer: '', delivery: '' }

  constructor(private readonly container: HTMLElement) {
    container.appendChild(this.renderer.domElement)
    this.scene.background = new THREE.Color(0x0d0b14)
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.6)
    sun.position.set(4, 10, 7)
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.1), sun, this.manor.group, this.markers.group, this.alarms.group)
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.resize()
    this.renderer.setAnimationLoop((time) => this.render(time))
  }

  setTaskNames(names: Record<TaskKind, string>): void {
    this.taskNames = names
  }

  update(snapshot: Snapshot): void {
    this.snapshot = snapshot
  }

  dispose(): void {
    this.resizeObserver.disconnect()
    this.renderer.setAnimationLoop(null)
    this.meshes.forEach((mesh) => mesh.dispose())
    this.manor.dispose()
    this.markers.dispose()
    this.alarms.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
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
      const mesh = this.meshes.get(info.id) ?? this.addMesh(info.id, new PlayerMesh(info))
      const state = snapshot.players.find((p) => p.id === info.id)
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

  private addMesh(id: string, mesh: PlayerMesh): PlayerMesh {
    this.meshes.set(id, mesh)
    this.scene.add(mesh.group)
    return mesh
  }

  private render(time: number): void {
    this.timer.update(time)
    const dt = this.timer.getDelta()
    if (this.snapshot) this.syncMeshes(this.snapshot, dt)
    const playing = this.snapshot?.phase === 'playing' ? this.snapshot : null
    const marked = playing ?? (this.snapshot?.phase === 'lobby' ? this.snapshot : null)
    const stations = marked?.tasks.flatMap(({ kind, station }) => (station ? [{ ...propOf(station), label: this.taskNames[kind] }] : []))
    this.markers.sync(stations ?? [], time)
    this.alarms.sync(playing?.sabotage?.stations.map(propOf) ?? [], time)
    const self = this.snapshot?.players.find((p) => p.id === this.snapshot?.selfId)
    this.manor.light(self && !self.ghost && playing ? self : null, this.snapshot?.sight ?? 0)
    if (self) this.focus.lerp(new THREE.Vector3(self.x, 0, self.y), Math.min(1, dt * 10))
    this.camera.position.copy(this.focus).add(CAMERA_OFFSET)
    this.camera.lookAt(this.focus)
    this.renderer.render(this.scene, this.camera)
  }
}
