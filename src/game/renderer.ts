import * as THREE from 'three'
import { recordFrame } from '../monitoring/gameMetrics'
import { BUILDINGS, type Building, DEFAULT_BUILDING } from '../shared/building/building'
import { propOf } from '../shared/building/decor'
import { TERROR_WHISPERS } from '../shared/core/config'
import type { PlayerInfo, PlayerState, Point, Snapshot, TaskKind } from '../shared/core/types'
import { FrameLimiter } from './frameLimiter'
import { CAMERA_OFFSET, viewSizeAt } from './gameView'
import { HazardMeshes } from './hazardMeshes'
import { HostClock } from './hostClock'
import { Manor } from './manor'
import { MonsterMeshes } from './monsterMeshes'
import { Performances } from './performances'
import { PlayerMesh } from './playerMesh'
import { ScentTrail } from './scentTrail'
import { ShutDoors } from './shutDoors'
import type { Marked } from './stationMarkers'
import { StationMarkers } from './stationMarkers'
import { lightingOf } from './universeLighting'

const SHADOW_RANGE = 14
const BACKGROUND_FRAMES_PER_SECOND = 30
const SUN_OFFSET = new THREE.Vector3(6, 8, -2)

// What a frame reads of a snapshot, worked out once when the snapshot arrives rather than on every frame.
interface Derived {
  states: Map<string, PlayerState>
  infos: Map<string, PlayerInfo>
  performers: PlayerState[]
  alarms: Marked[]
  self: PlayerState | undefined
  bodies: (Point & { id: string; key: string })[]
  // A mimic is drawn as the player it copies, under an id of its own.
  mimics: PlayerState[]
  // The ids of everything that has a mesh.
  known: Set<string>
}

// From the first threshold of the Terror, the lights flicker now and then.
const flicker = (terror: number, time: number): number => {
  if (terror < TERROR_WHISPERS) return 0
  return 0.3 * Math.max(0, Math.sin(time * 0.013) * Math.sin(time * 0.0371) - 0.4)
}

export class GameRenderer {
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true })
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
  private readonly sun: THREE.DirectionalLight
  private readonly ambient = new THREE.AmbientLight()
  private ambientIntensity = 1
  private building: Building = DEFAULT_BUILDING
  private manor = new Manor(this.building)
  private readonly markers = new StationMarkers(0xffd60a)
  private readonly alarms = new StationMarkers(0xff3030)
  private readonly goal = new StationMarkers(0x34d399, 1, 1.8)
  private readonly performances = new Performances()
  private readonly doors = new ShutDoors()
  private readonly scent = new ScentTrail()
  private readonly monsters = new MonsterMeshes()
  private readonly hazards = new HazardMeshes()
  private readonly meshes = new Map<string, PlayerMesh>()
  private readonly focus = new THREE.Vector3(DEFAULT_BUILDING.spawn.x, 0, DEFAULT_BUILDING.spawn.y)
  private readonly timer = new THREE.Timer()
  private readonly clock = new HostClock()
  private readonly limiter = new FrameLimiter(BACKGROUND_FRAMES_PER_SECOND)
  private inBackground = false
  private lastFrame = 0
  private readonly resizeObserver: ResizeObserver
  private snapshot: Snapshot | null = null
  private derived: Derived | null = null
  private stations: Marked[] = []
  private goals: Marked[] = []
  private readonly target = new THREE.Vector3()
  private taskLabel: (kind: TaskKind, step: number) => string = () => ''

  constructor(private readonly container: HTMLElement) {
    container.appendChild(this.renderer.domElement)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    const sun = new THREE.DirectionalLight()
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
      this.ambient,
      sun,
      sun.target,
      this.manor.group,
      this.markers.group,
      this.alarms.group,
      this.goal.group,
      this.performances.group,
      this.doors.group,
      this.scent.group,
      this.monsters.group,
      this.hazards.group,
    )
    this.light(this.building)
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.resize()
    this.renderer.setAnimationLoop((time) => this.render(time))
  }

  // Where the tutorial sends the player.
  setGoal(point: Point | null): void {
    this.goals = point ? [point] : []
  }

  // Draws less often while a window covers the scene: the cameras are a second scene to draw, the minigames have their own animations.
  setInBackground(inBackground: boolean): void {
    this.inBackground = inBackground
  }

  setTaskLabel(label: (kind: TaskKind, step: number) => string): void {
    this.taskLabel = label
    if (this.snapshot) this.stations = this.stationsOf(this.snapshot)
  }

  update(snapshot: Snapshot): void {
    this.snapshot = snapshot
    this.clock.sync(snapshot.clock)
    if (snapshot.building !== this.building.id) this.rebuild(snapshot.building)
    const infos = new Map(snapshot.roster.map((info) => [info.id, info]))
    const bodies = snapshot.bodies.map((body) => ({ ...body, key: `body-${body.id}` }))
    const mimics = snapshot.players.filter((state) => !infos.has(state.id) && state.disguise && infos.has(state.disguise))
    this.derived = {
      states: new Map(snapshot.players.map((state) => [state.id, state])),
      infos,
      performers: snapshot.players.filter((state) => state.performing),
      alarms: this.markedOf(snapshot)?.sabotage?.stations.map((station) => propOf(station)) ?? [],
      self: snapshot.players.find((state) => state.id === snapshot.selfId),
      bodies,
      mimics,
      known: new Set([...infos.keys(), ...bodies.map((body) => body.key), ...mimics.map(({ id }) => id)]),
    }
    this.stations = this.stationsOf(snapshot)
  }

  private markedOf(snapshot: Snapshot): Snapshot | null {
    if (snapshot.phase === 'playing' || snapshot.phase === 'lobby') return snapshot
    return null
  }

  private stationsOf(snapshot: Snapshot): Marked[] {
    const marked = this.markedOf(snapshot)
    if (!marked || marked.sabotage?.kind === 'communications') return []
    return marked.tasks.flatMap(({ kind, step, station }) => (station ? [{ ...propOf(station), label: this.taskLabel(kind, step) }] : []))
  }

  dispose(): void {
    this.resizeObserver.disconnect()
    this.renderer.setAnimationLoop(null)
    this.meshes.forEach((mesh) => mesh.dispose())
    this.manor.dispose()
    this.markers.dispose()
    this.alarms.dispose()
    this.goal.dispose()
    this.performances.dispose()
    this.doors.dispose()
    this.scent.dispose()
    this.monsters.dispose()
    this.hazards.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }

  private rebuild(id: string): void {
    const next = BUILDINGS[id]
    if (!next) return
    this.building = next
    this.focus.set(next.spawn.x, 0, next.spawn.y)
    this.scene.remove(this.manor.group)
    this.manor.dispose()
    this.manor = new Manor(next)
    this.scene.add(this.manor.group)
    this.light(next)
  }

  private light({ universe }: Building): void {
    const { background, ambient, sun, fog } = lightingOf(universe)
    this.scene.background = new THREE.Color(background)
    this.scene.fog = fog && new THREE.FogExp2(fog.color, fog.density)
    this.ambient.color.set(ambient.color)
    this.ambientIntensity = ambient.intensity
    this.ambient.intensity = ambient.intensity
    this.sun.color.set(sun.color)
    this.sun.intensity = sun.intensity
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.container
    if (!clientWidth || !clientHeight) return
    const aspect = clientWidth / clientHeight
    const size = viewSizeAt(aspect)
    this.renderer.setSize(clientWidth, clientHeight)
    Object.assign(this.camera, {
      left: (-size * aspect) / 2,
      right: (size * aspect) / 2,
      top: size / 2,
      bottom: -size / 2,
    })
    this.camera.updateProjectionMatrix()
  }

  private syncMeshes(snapshot: Snapshot, { states, infos, bodies, mimics, known }: Derived, dt: number): void {
    this.meshes.forEach((mesh, id) => {
      if (known.has(id)) return
      this.scene.remove(mesh.group)
      mesh.dispose()
      this.meshes.delete(id)
    })
    snapshot.roster.forEach((info) => {
      const state = states.get(info.id)
      // A disguised player wears the look of the one they copy.
      const look = (state?.disguise && infos.get(state.disguise)) || info
      const mesh = this.dressed(info.id, look)
      if (!state) return mesh.hide()
      mesh.apply(state, dt)
    })
    mimics.forEach((state) => this.dressed(state.id, infos.get(state.disguise!)!).apply(state, dt))
    bodies.forEach((body) => {
      const mesh = this.meshes.get(body.key)
      if (mesh) return mesh.fall(dt)
      const info = infos.get(body.id)
      if (!info) return
      const fresh = !!this.meshes.get(body.id)?.wasJustShown()
      this.addMesh(body.key, new PlayerMesh(info)).lie(body, !fresh)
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
    recordFrame(time - this.lastFrame)
    this.lastFrame = time
    if (this.inBackground && !this.limiter.isDue(time)) return
    this.timer.update(time)
    const dt = this.timer.getDelta()
    const { snapshot, derived } = this
    if (snapshot && derived) this.syncMeshes(snapshot, derived, dt)
    const playing = snapshot?.phase === 'playing' ? snapshot : null
    this.ambient.intensity = this.ambientIntensity * (1 - flicker(snapshot?.terror ?? 0, time))
    this.markers.sync(this.stations, time)
    this.performances.sync(derived?.performers ?? [], time / 1000)
    this.scent.sync(snapshot?.trail ?? [])
    this.monsters.sync(snapshot?.monsters ?? [], time / 1000)
    this.hazards.sync(snapshot?.resin ?? [], snapshot?.corroded ?? [], snapshot?.players.filter((p) => p.cocoon) ?? [])
    this.alarms.sync(derived?.alarms ?? [], time)
    this.goal.sync(this.goals, time)
    const self = derived?.self
    this.manor.animate(time / 1000, this.clock.now())
    const room = snapshot?.doors?.room ?? null
    const melted = snapshot?.doors?.melted
    this.doors.sync(this.building, room, melted)
    this.manor.setWatched(snapshot?.watched ?? [])
    this.manor.light(self && !self.ghost && playing ? self : null, snapshot?.sight ?? 0, room, melted)
    const centre = snapshot?.viewpoint ?? self
    if (centre) this.focus.lerp(this.target.set(centre.x, 0, centre.y), Math.min(1, dt * 10))
    this.sun.target.position.copy(this.focus)
    this.sun.position.copy(this.focus).add(SUN_OFFSET)
    this.camera.position.copy(this.focus).add(CAMERA_OFFSET)
    this.camera.lookAt(this.focus)
    this.renderer.render(this.scene, this.camera)
  }
}
