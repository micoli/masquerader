import * as THREE from 'three'
import { BUILDINGS, type Building, CAMERA_LIFT } from '../shared/building/building'
import { aimsAt, CAMERA_FOV, type Camera, headingOf } from '../shared/building/cameras'
import { shutBy } from '../shared/building/doors'
import { UNLIMITED_SIGHT_RANGE } from '../shared/core/config'
import type { PlayerInfo, Point, Snapshot, SurveillanceView } from '../shared/core/types'
import { canSee } from '../shared/space/visibility'
import { FrameLimiter } from './frameLimiter'
import { HostClock } from './hostClock'
import { Manor } from './manor'
import { MonsterMeshes } from './monsterMeshes'
import { Performances } from './performances'
import { PlayerMesh } from './playerMesh'
import { ShutDoors } from './shutDoors'
import { lightingOf } from './universeLighting'

// What the camera does not film stays nearly black.
const UNFILMED = 0.04
const HEIGHT = CAMERA_LIFT + 0.5
const AIM = 3.5
// The picture is lit again for every step of this angle the camera sweeps.
const RELIGHT_ANGLE = Math.PI / 180
const FRAMES_PER_SECOND = 30

// The second view of the building, from the watched camera, showing only what the host says it films.
export class SurveillanceRenderer {
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true })
  private readonly scene = new THREE.Scene()
  private readonly view = new THREE.PerspectiveCamera(45, 1, 0.35, 200)
  private readonly ambient = new THREE.AmbientLight()
  private readonly sun = new THREE.DirectionalLight()
  private readonly performances = new Performances()
  private readonly doors = new ShutDoors()
  private readonly monsters = new MonsterMeshes()
  private readonly meshes = new Map<string, PlayerMesh>()
  private readonly timer = new THREE.Timer()
  private readonly clock = new HostClock()
  private readonly limiter = new FrameLimiter(FRAMES_PER_SECOND)
  // Whether walls and range let the watched camera see a point, whichever way it aims.
  private readonly reached = new Map<Point, boolean>()
  private reachedFrom = ''
  private readonly resizeObserver: ResizeObserver
  private building: Building | null = null
  private manor: Manor | null = null
  private snapshot: Snapshot | null = null

  constructor(private readonly container: HTMLElement) {
    container.appendChild(this.renderer.domElement)
    this.sun.position.set(6, 8, -2)
    this.scene.add(this.ambient, this.sun, this.performances.group, this.doors.group, this.monsters.group)
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.resize()
    this.renderer.setAnimationLoop((time) => this.render(time))
  }

  update(snapshot: Snapshot): void {
    this.snapshot = snapshot
    this.clock.sync(snapshot.clock)
    if (snapshot.building !== this.building?.id) this.rebuild(snapshot.building)
  }

  dispose(): void {
    this.resizeObserver.disconnect()
    this.renderer.setAnimationLoop(null)
    this.meshes.forEach((mesh) => mesh.dispose())
    this.manor?.dispose()
    this.performances.dispose()
    this.doors.dispose()
    this.monsters.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }

  private rebuild(id: string): void {
    const next = BUILDINGS[id]
    if (!next) return
    if (this.manor) this.scene.remove(this.manor.group)
    this.manor?.dispose()
    this.building = next
    this.manor = new Manor(next, UNFILMED)
    this.scene.add(this.manor.group)
    const { background, ambient, sun, fog } = lightingOf(next.universe)
    this.scene.background = new THREE.Color(background)
    this.scene.fog = fog && new THREE.FogExp2(fog.color, fog.density)
    this.ambient.color.set(ambient.color)
    this.ambient.intensity = ambient.intensity
    this.sun.color.set(sun.color)
    this.sun.intensity = sun.intensity
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.container
    if (!clientWidth || !clientHeight) return
    const aspect = clientWidth / clientHeight
    this.renderer.setSize(clientWidth, clientHeight)
    this.view.aspect = aspect
    this.view.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(CAMERA_FOV / 2) / aspect))
    this.view.updateProjectionMatrix()
  }

  private light(
    building: Building,
    manor: Manor,
    camera: Camera,
    range: number,
    room: string | null,
    clock: number,
    melted: number[] = [],
  ): void {
    const from = `${building.id},${camera.index},${range},${room},${melted.length}`
    if (from !== this.reachedFrom) this.reached.clear()
    this.reachedFrom = from
    const shut = new Set([...shutBy(room, building)].filter((cell) => !melted.includes(cell)))
    const reaches = (point: Point) => {
      const known = this.reached.get(point)
      if (known !== undefined) return known
      const found = canSee(building, camera, point, range, shut)
      this.reached.set(point, found)
      return found
    }
    // Without a range limit the floor stays still: a sweeping cone would make the tiles at its edges blink.
    if (range === UNLIMITED_SIGHT_RANGE) return manor.lightWhere(from, reaches)
    const step = Math.round(headingOf(camera, clock) / RELIGHT_ANGLE)
    manor.lightWhere(`${from},${step}`, (point) => reaches(point) && aimsAt(camera, clock, point))
  }

  private aim(camera: Camera, clock: number): void {
    const heading = headingOf(camera, clock)
    this.view.position.set(camera.x, HEIGHT, camera.y)
    this.view.lookAt(camera.x + Math.sin(heading) * AIM, 0, camera.y + Math.cos(heading) * AIM)
  }

  private show({ roster }: Snapshot, { players, bodies, monsters }: SurveillanceView, dt: number): void {
    const infos = new Map(roster.map((info) => [info.id, info]))
    const shown = new Set<string>()
    players.forEach((state) => {
      // A disguised player wears the look of the one they copy, and so does a mimic.
      const look = (state.disguise && infos.get(state.disguise)) || infos.get(state.id)
      if (!look) return
      shown.add(state.id)
      this.dressed(state.id, look).apply(state, dt)
    })
    bodies.forEach((body) => {
      const info = infos.get(body.id)
      if (!info) return
      const key = `body-${body.id}`
      shown.add(key)
      this.dressed(key, info).lie(body, true)
    })
    this.meshes.forEach((mesh, id) => {
      if (!shown.has(id)) mesh.hide()
    })
    this.monsters.sync(monsters, performance.now() / 1000)
    this.performances.sync(
      players.filter((state) => state.performing),
      performance.now() / 1000,
    )
  }

  private dressed(id: string, look: PlayerInfo): PlayerMesh {
    const known = this.meshes.get(id)
    if (known?.wears(look)) return known
    if (known) {
      this.scene.remove(known.group)
      known.dispose()
    }
    const mesh = new PlayerMesh(look)
    this.meshes.set(id, mesh)
    this.scene.add(mesh.group)
    return mesh
  }

  private render(time: number): void {
    const { snapshot, building, manor } = this
    // Static covers the whole picture.
    if (snapshot?.sabotage?.kind === 'communications') return
    if (!this.limiter.isDue(time)) return
    this.timer.update(time)
    const feed = snapshot?.surveillance
    const camera = building?.cameras.find(({ index }) => index === feed?.camera)
    if (!snapshot || !building || !manor || !feed || !camera) return
    this.show(snapshot, feed, this.timer.getDelta())
    const room = snapshot.doors?.room ?? null
    const clock = this.clock.now()
    const melted = snapshot.doors?.melted
    this.doors.sync(building, room, melted)
    this.light(building, manor, camera, feed.range, room, clock, melted)
    manor.animate(time / 1000, clock)
    this.aim(camera, clock)
    this.view.updateMatrixWorld()
    this.meshes.forEach((mesh) => mesh.keepNameInFrame(this.view))
    this.renderer.render(this.scene, this.view)
  }
}
