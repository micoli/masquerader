import { Bot } from '../bots/bot'
import { BotDirector, type DirectorState } from '../bots/botDirector'
import { PROFILES } from '../bots/difficulty'
import { Suspicion } from '../bots/suspicion'
import { Trail } from '../bots/trail'
import { BUILDING_IDS, BUILDINGS, type Building, DEFAULT_BUILDING } from '../building/building'
import { type Camera, films } from '../building/cameras'
import { freeNear } from '../building/decor'
import { clearOf, doorsOf, type Shut, shutBy } from '../building/doors'
import { locate } from '../building/locate'
import { Aliens, BEACON_DUCT_SECONDS, BEACON_STUN_SECONDS, CORROSION_COOLDOWN, emptyHive, type Hive } from '../monsters/aliens'
import { isCurable, isLost, stageOf, stepIncubation } from '../monsters/infection'
import {
  AURA_SIGHT_FACTOR,
  AURA_TERROR_PER_SECOND,
  Drifters,
  FALSE_ALARM_TERROR,
  HALLUCINATION_SECONDS,
  inAura,
  stepExposure,
} from '../monsters/madness'
import { MIMIC_APPEARANCE_TERROR, Mimics } from '../monsters/mimics'
import { DREAD_MONSTERS, farthestFirst, type Monster, type MonsterView, UNIVERSE_KINDS } from '../monsters/monsters'
import { Prowlers } from '../monsters/prowlers'
import { release, stepSeizure } from '../monsters/seizure'
import { drawRoles } from '../roles/draw'
import { type Corpse, Powers, type PowersState } from '../roles/powers'
import { isNeutral, teamOf } from '../roles/roles'
import { BuildingVote } from '../rules/buildingVote'
import { type Graveyard, heartbreak, slay } from '../rules/death'
import { follow, stepFollowing } from '../rules/follow'
import { GhostChat } from '../rules/ghostChat'
import { Meeting } from '../rules/meeting'
import { Predictions } from '../rules/predictions'
import { postRemark } from '../rules/remarks'
import { RoundRecord } from '../rules/roundRecord'
import { isAt, offeredSabotages, Sabotage } from '../rules/sabotage'
import { budgetOf } from '../rules/taskDifficulty'
import { isVisual } from '../rules/taskKinds'
import { assignTasks, pointsOf, practice, progressOf, stationOf, type Task, viewOf } from '../rules/tasks'
import { linkedTo, type Vent, ventNear } from '../rules/vents'
import { hearing } from '../rules/voice'
import { caughtIn, collides, float, move } from '../space/movement'
import { canSee } from '../space/visibility'
import { decode, encode } from './codec'
import {
  BEACON_RECHARGE,
  BUTTON_RANGE,
  CURE_TERROR,
  DARK_SIGHT_RANGE,
  DOORS_SECONDS,
  ELDER_SIGN_RECHARGE,
  ELDER_SIGN_TERROR,
  EMERGENCIES_PER_PLAYER,
  EMERGENCY_COOLDOWN,
  FREEING_RANGE,
  IMMUNITY_SECONDS,
  IMPOSTOR_SIGHT_RANGE,
  INFECTED_TERROR_PER_SECOND,
  KILL_RANGE,
  MAX_PLAYERS,
  MIN_PLAYERS,
  NAME_LENGTH,
  OPENING_KILL_COOLDOWN,
  OPENING_SABOTAGE_COOLDOWN,
  PLAYER_SPEED,
  REJOIN_SECONDS,
  REPORT_RANGE,
  RESIN_RADIUS,
  RESIN_SLOWDOWN,
  SABOTAGE_COOLDOWN,
  SIGHT_RANGE,
  TASK_RANGE,
  TERROR_DOORS,
  TERROR_DOORS_EVERY,
  TERROR_FILL_MINUTES,
  TERROR_MAX,
  TERROR_SIGHT_FACTOR,
  TERROR_WAKING,
  TWO_IMPOSTOR_PLAYERS,
  UNLIMITED_SIGHT_RANGE,
} from './config'
import { BOT_NAMES } from './identity'
import { type Dress, sanitizeColor, sanitizeWardrobe, startingWardrobe, type Wardrobe } from './outfit'
import { distance, type Player } from './player'
import { DEFAULT_SETTINGS, type Settings, sanitize } from './settings'
import type {
  Action,
  Actions,
  Body,
  DoorsView,
  IdentityChange,
  Performance,
  Phase,
  PlayerState,
  Point,
  PracticeRole,
  Remark,
  Role,
  RoundSummary,
  SabotageKind,
  Snapshot,
  Spot,
  SurveillanceView,
  VentView,
  VictoryCause,
  Winner,
} from './types'
import { pickColor, wardrobeFor } from './worldIdentity'

const SPAWN_RADIUS = 2.5
const SPAWN_RING_SIZE = 10
const BLURRED_NAME = '???'
const BLURRED_COLOR = '#8a8a8a'

// What a game saved by an older version lacks for a player.
const SAVED_PLAYER_DEFAULTS: Partial<Player> = {
  infected: null,
  immune: 0,
  exposure: 0,
  phantom: null,
  seized: null,
  cocooned: false,
  freed: 0,
  grace: 0,
  freeing: false,
  watching: null,
  following: null,
}

const viewOfMonster = ({ id, kind, x, y, angle, moving, as, duct }: Monster): MonsterView => ({
  id,
  kind,
  x,
  y,
  angle,
  moving,
  ...(as ? { as } : {}),
  ...(duct === 'rattle' ? { rattling: true as const } : {}),
})

const CLASSES = { Bot, BuildingVote, GhostChat, Meeting, Predictions, RoundRecord, Sabotage, Suspicion, Trail }

// What a successor needs to resume the game, building objects included by reference.
export interface WorldSave {
  building: string
  state: unknown
}

interface WorldState {
  phase: Phase
  settings: Settings
  revealAll: boolean
  forcedRoles: Map<string, Role>
  players: Map<string, Player>
  bodies: Corpse[]
  meeting: Meeting | null
  ghostChat: GhostChat
  predictions: Predictions
  buildingVote: BuildingVote | null
  winner: Winner | null
  record: RoundRecord | null
  summary: RoundSummary | null
  emergencyCooldown: number
  sabotage: Sabotage | null
  sabotageCooldown: number
  doors: DoorsView | null
  doorsCooldown: number
  terror: number
  signs: number[]
  monsters: Monster[]
  hive: Hive
  botCount: number
  host: string
  clock: number
  director: DirectorState
  powers: PowersState
}

export interface Inspected extends Point {
  id: string
  bot: boolean
  role: Role | null
  alive: boolean
}

const IDENTITY_CHANGES_KEPT = 5

export const cleanName = (name: unknown): string => String(name).trim().slice(0, NAME_LENGTH)

export class World {
  phase: Phase = 'lobby'
  settings: Settings = DEFAULT_SETTINGS
  revealAll = false
  // Bumped by every action and every change of phase, roster or sabotage: what a successor must not miss.
  revision = 0
  host = ''
  forcedRoles = new Map<string, Role>()
  // Set by a tutorial lesson: impostor bots neither kill nor sabotage unless told to.
  directed = false
  private players = new Map<string, Player>()
  private identityChanges: IdentityChange[] = []
  private identityCount = 0
  private bodies: Corpse[] = []
  private meeting: Meeting | null = null
  private ghostChat = new GhostChat()
  private predictions = new Predictions()
  private current: Building = DEFAULT_BUILDING
  private buildingVote: BuildingVote | null = null
  private winner: Winner | null = null
  private record: RoundRecord | null = null
  private summary: RoundSummary | null = null
  private emergencyCooldown = 0
  private sabotage: Sabotage | null = null
  private sabotageCooldown = 0
  private doors: DoorsView | null = null
  private doorsCooldown = 0
  private terror = 0
  // Seconds before each elder sign of the building can be used again.
  private signs: number[] = []
  private terrorDoorsIn = 0
  private clock = 0
  private monsters: Monster[] = []
  private hive: Hive = emptyHive()
  private botCount = 0
  private readonly director = new BotDirector({
    building: () => this.current,
    players: () => this.all(),
    sabotage: () => this.sabotage,
    sabotages: () => offeredSabotages(this.settings, this.current),
    shut: () => this.shut(),
    actionsFor: (player) => this.actionsFor(player),
    act: (id, action) => this.act(id, action),
    advance: (player, taskId) => this.advance(player, taskId),
    watches: (viewer, target) => this.watches(viewer, target),
    terror: () => (this.hasTerror() ? this.terror : null),
    monsters: () => this.monsters.filter(({ duct }) => duct !== 'hidden'),
    corroded: () => this.hive.corroded,
    readyBeacons: () => this.current.beacons.filter((_, index) => this.hive.beacons[index] === 0),
    readySigns: () => this.current.elderSigns.filter((_, index) => this.signs[index] === 0),
    mimics: () => this.monsters.flatMap(({ kind, as, x, y }) => (kind === 'mimic' && as ? [{ as, x, y }] : [])),
    performing: (player) => !!this.performanceOf(player),
    random: () => this.random(),
    directed: () => this.directed,
    difficulty: () => this.settings.botDifficulty,
    notebook: (id) => this.powers.notebook(id),
    trail: (id) => this.powers.trailOf(id),
    reach: () => PROFILES[this.settings.botDifficulty].powers,
  })
  private readonly prowlers = new Prowlers({
    building: () => this.current,
    shut: () => this.shut(),
    targets: () => this.all().filter((p) => p.alive && !p.waiting && !p.vent),
    difficulty: () => this.settings.botDifficulty,
    boosted: () => this.terror >= TERROR_WAKING,
    infect: (id) => this.infect(id),
    random: () => this.random(),
  })
  private readonly mimics = new Mimics({
    building: () => this.current,
    shut: () => this.shut(),
    players: () => this.all().filter((p) => p.alive && !p.waiting && !p.vent),
    watches: (viewer, target) => this.watches(viewer, target),
    random: () => this.random(),
    appeared: () => (this.terror = Math.min(TERROR_MAX, this.terror + MIMIC_APPEARANCE_TERROR)),
  })
  private readonly drifters = new Drifters({
    building: () => this.current,
    shut: () => this.shut(),
    random: () => this.random(),
  })
  private readonly aliens = new Aliens({
    building: () => this.current,
    shut: () => this.shut(),
    targets: () => this.all().filter((p) => p.alive && !p.waiting && !p.vent),
    stations: () => this.corrodible(),
    relentless: () => this.settings.dread === 'relentless',
    cocoon: (id) => this.cocoon(id),
    random: () => this.random(),
  })
  private readonly powers = new Powers({
    building: () => this.current,
    phase: () => this.phase,
    players: () => this.all(),
    random: () => this.random(),
    watches: (viewer, target) => this.watches(viewer, target),
    meeting: () => this.meeting,
    corpses: () => this.bodies,
    sabotageKind: () => this.sabotage?.kind ?? null,
    sabotageReady: () => !this.sabotage && (this.phase === 'lobby' || this.sabotageCooldown === 0),
    repair: () => this.repair(),
    murder: (killerId, victim) => this.murder(killerId, victim),
    revive: (player) => this.revive(player),
    used: (id) => this.record?.power(id),
    darkEnded: () => (this.sabotageCooldown = SABOTAGE_COOLDOWN),
  })

  constructor(private readonly random: () => number = Math.random) {}

  get building(): Building {
    return this.current
  }

  static restore({ building: id, state }: WorldSave, random: () => number = Math.random): World {
    const world = new World(random)
    const known = BUILDINGS[id]
    world.current = known ?? DEFAULT_BUILDING
    const saved = decode<WorldState>(state, { classes: CLASSES, wiring: { random }, shared: world.current })
    const { director, powers, ...fields } = saved
    Object.assign(world, fields, { settings: { ...DEFAULT_SETTINGS, ...fields.settings } })
    world.players.forEach((player) => {
      player.wardrobe ??= startingWardrobe(player.outfit)
      const missing = Object.entries(SAVED_PLAYER_DEFAULTS).filter(([field]) => player[field as keyof Player] === undefined)
      Object.assign(player, Object.fromEntries(missing))
    })
    // The saved positions belong to a building that no longer exists.
    if (!known) world.respawn()
    // The building may have been edited since: nobody can walk out of a piece of furniture.
    world.players.forEach((player) => {
      if (player.alive && !player.waiting && !player.vent) Object.assign(player, freeNear(world.current, player))
    })
    if (world.phase === 'playing') world.resetMimics(false)
    world.director.load(director)
    if (powers) world.powers.load(powers)
    return world
  }

  save(): WorldSave {
    const state: WorldState = {
      phase: this.phase,
      settings: this.settings,
      revealAll: this.revealAll,
      forcedRoles: this.forcedRoles,
      players: this.players,
      bodies: this.bodies,
      meeting: this.meeting,
      ghostChat: this.ghostChat,
      predictions: this.predictions,
      buildingVote: this.buildingVote,
      winner: this.winner,
      record: this.record,
      summary: this.summary,
      emergencyCooldown: this.emergencyCooldown,
      sabotage: this.sabotage,
      sabotageCooldown: this.sabotageCooldown,
      doors: this.doors,
      doorsCooldown: this.doorsCooldown,
      terror: this.terror,
      signs: this.signs,
      monsters: this.monsters,
      hive: this.hive,
      botCount: this.botCount,
      host: this.host,
      clock: this.clock,
      director: this.director.save(),
      powers: this.powers.save(),
    }
    return { building: this.current.id, state: encode(state, { classes: CLASSES, wiring: { random: this.random }, shared: this.current }) }
  }

  // The human who takes over if the host disappears, when the setting is on: a ghost, then the living who joined first, then a waiting player.
  successor(): string | null {
    if (!this.settings.hostMigration) return null
    const humans = this.all().filter((p) => !p.bot && p.connected && p.id !== this.host)
    const rank = (p: Player) => (p.waiting ? 2 : p.alive ? 1 : 0)
    return humans.sort((a, b) => rank(a) - rank(b))[0]?.id ?? null
  }

  nameOf(id: string): string | undefined {
    return this.players.get(id)?.name
  }

  has(id: string): boolean {
    return this.players.has(id)
  }

  add(id: string, name: string, bot = false, dress?: Dress): boolean {
    if (!this.hasSeat(bot)) return false
    const kept = cleanName(name) || '?'
    const preferredColor = sanitizeColor(dress?.color)
    const wardrobe = wardrobeFor(kept, bot, dress)
    const player: Player = {
      id,
      name: kept,
      color: this.pickColor(preferredColor),
      preferredColor,
      outfit: wardrobe[this.current.universe],
      wardrobe,
      bot,
      connected: true,
      waiting: this.phase !== 'lobby',
      ...this.current.spawn,
      angle: 0,
      moving: false,
      input: { x: 0, y: 0 },
      away: 0,
      brain: bot ? new Bot(this.random) : null,
      role: null,
      special: null,
      lover: null,
      power: { cooldown: 0, spent: false, uses: 0 },
      disguise: null,
      ejected: false,
      disruptions: 0,
      alive: true,
      announced: false,
      killCooldown: 0,
      emergencies: 0,
      tasks: [],
      working: null,
      vent: null,
      infected: null,
      immune: 0,
      exposure: 0,
      phantom: null,
      seized: null,
      cocooned: false,
      freed: 0,
      grace: 0,
      freeing: false,
      voice: false,
      watching: null,
      following: null,
    }
    this.players.set(id, player)
    this.spawn(player, this.players.size - 1)
    this.revision++
    return true
  }

  // A full game gives a seat to a human by sending a bot away.
  private hasSeat(bot: boolean): boolean {
    if (this.players.size < MAX_PLAYERS) return true
    if (bot) return false
    if (this.phase === 'lobby') return this.ejectBot()
    // Each late joiner beyond capacity takes the seat of a bot when the round is over.
    return this.players.size - MAX_PLAYERS < this.all().filter((p) => p.bot).length
  }

  private ejectBot(): boolean {
    const bot = this.all().findLast((p) => p.bot)
    if (!bot) return false
    this.depart(bot)
    return true
  }

  addBot(): void {
    if (this.phase !== 'lobby') return
    const taken = new Set(this.all().map((p) => p.name))
    const name = BOT_NAMES.find((candidate) => !taken.has(candidate)) ?? 'Bot'
    this.add(`bot-${++this.botCount}`, name, true)
  }

  removeBot(): void {
    if (this.phase !== 'lobby') return
    const bot = this.all().findLast((p) => p.bot)
    if (bot) this.players.delete(bot.id)
  }

  configure(changes: Partial<Settings>): void {
    if (this.phase === 'lobby') this.settings = sanitize(this.settings, changes)
  }

  disconnect(id: string): void {
    const player = this.players.get(id)
    if (!player) return
    this.revision++
    if (this.phase === 'lobby' || player.waiting) return void this.players.delete(id)
    player.connected = false
    player.input = { x: 0, y: 0 }
    player.away = 0
    player.working = null
    player.watching = null
    player.following = null
  }

  reconnect(id: string): void {
    const player = this.players.get(id)
    if (!player) return
    player.connected = true
    this.revision++
  }

  // After a host migration, every other human gets the time to find the new host, even in the lobby.
  holdPlacesBut(id: string): void {
    this.players.forEach((player) => {
      if (player.bot || player.id === id) return
      player.connected = false
      player.input = { x: 0, y: 0 }
      player.away = 0
    })
  }

  setInput(id: string, { x, y }: Point): void {
    const player = this.players.get(id)
    if (!player || !Number.isFinite(x) || !Number.isFinite(y)) return
    const length = Math.max(1, Math.hypot(x, y))
    player.input = { x: x / length, y: y / length }
    if (x || y) player.following = null
  }

  start(): void {
    const players = this.all()
    if (this.phase !== 'lobby' || players.length < MIN_PLAYERS) return
    this.phase = 'playing'
    this.assignRoles(players)
    this.assignSpecials(players)
    this.powers.begin(players)
    players.forEach((player) => {
      player.alive = true
      player.ejected = false
      player.announced = false
      player.emergencies = EMERGENCIES_PER_PLAYER
      player.tasks = assignTasks(this.current, budgetOf(this.settings.taskCount), this.random, this.settings.visualTasks)
      player.working = null
      player.watching = null
      player.following = null
      player.infected = null
      player.immune = 0
      this.release(player, 0)
      player.exposure = 0
      player.phantom = null
      player.brain?.forget()
    })
    this.record = new RoundRecord(
      players.map(({ id, name, color, outfit, bot, role, special, lover, tasks }) => ({
        id,
        name,
        color,
        outfit,
        bot,
        role: role!,
        special,
        lover,
        steps: tasks.reduce((sum, task) => sum + task.stations.length, 0),
        points: tasks.reduce((sum, task) => sum + task.stations.length * pointsOf(task), 0),
      })),
    )
    this.ghostChat = new GhostChat()
    this.predictions = new Predictions()
    this.sabotage = null
    this.terror = 0
    this.signs = this.current.elderSigns.map(() => 0)
    this.hive = emptyHive(this.current.beacons.length)
    this.gather()
    this.resetMimics(true)
  }

  backToLobby(): void {
    if (this.phase === 'lobby') return
    this.phase = 'lobby'
    this.meeting = null
    this.winner = null
    this.record = null
    this.summary = null
    this.sabotage = null
    this.doors = null
    this.terror = 0
    this.monsters = []
    this.hive = emptyHive()
    this.bodies = []
    const latecomers = this.all().filter((p) => p.waiting)
    this.players.forEach((player) => {
      if (!player.connected) return void this.players.delete(player.id)
      player.waiting = false
      player.alive = true
      player.announced = false
      player.role = null
      player.special = null
      player.lover = null
      player.disguise = null
      player.ejected = false
      player.tasks = []
      player.working = null
      player.watching = null
      player.following = null
    })
    this.powers.begin(this.all())
    for (let excess = this.players.size - MAX_PLAYERS; excess > 0; excess--) this.ejectBot()
    latecomers.forEach((player) => (player.color = this.pickColor(player.preferredColor, player)))
    this.respawn()
  }

  act(id: string, action: Action): void {
    const player = this.players.get(id)
    if (!player) return
    this.revision++
    if (action.kind === 'voice') return void (player.voice = !!action.enabled)
    if (action.kind === 'dress') return this.dress(player, action.wardrobe, action.color)
    if (action.kind === 'rename') return this.rename(player, action.name)
    if (action.kind === 'chat') return this.chat(player, action.text)
    if (player.waiting) return
    if (action.kind === 'free') return void (player.freeing = !!action.on && player.alive && player.seized === null)
    if (action.kind === 'work') return void (player.working = isLost(player) ? null : action.id)
    if (action.kind === 'remark') return this.remark(player, action.remark, action.about, action.spot)
    if (action.kind === 'vote') return this.vote(player, action.target)
    if (action.kind === 'skipDiscussion') return this.skipDiscussion(player)
    if (action.kind === 'proposeBuilding') return this.proposeBuilding(player, action.id)
    if (action.kind === 'voteBuilding') return this.voteBuilding(player, action.agree)
    if (action.kind === 'practiceRole') return this.practiceRole(player, action.role)
    if (action.kind === 'power') return this.usePower(player, action)
    if (action.kind === 'bet') return this.bet(player, action.target)
    if (action.kind === 'predict') return this.predict(player, action.about, action.target)
    if (action.kind === 'follow') return this.follow(player, action.target)
    const actions = this.actionsFor(player)
    if (action.kind === 'watch') {
      const known = this.current.cameras.some(({ index }) => index === action.camera)
      return void (player.watching = actions.screen && known ? action.camera : null)
    }
    if (action.kind === 'sabotage') return actions.sabotage ? this.startSabotage(player, action.target) : undefined
    if (action.kind === 'closeDoors') return actions.doors ? this.closeDoors(player, action.room) : undefined
    if (action.kind === 'repair') return actions.repair ? this.repair() : undefined
    if (action.kind === 'seal') return actions.seal ? this.seal(player) : undefined
    if (action.kind === 'pulse') return actions.pulse ? this.pulse(player) : undefined
    if (action.kind === 'vent') return actions.vent ? this.toggleVent(player) : undefined
    if (action.kind === 'crawl') return this.crawl(player, action.to)
    if (action.kind === 'completeTask') {
      if (this.phase !== 'playing' || actions.use !== action.id || player.role !== 'crewmate') return
      return this.advance(player, action.id)
    }
    if (action.kind === 'kill' && actions.kill) return this.kill(player, this.players.get(actions.kill)!)
    if (action.kind === 'report' && actions.report) {
      const body = this.reportable(player)
      return body ? this.callMeeting(player, body) : this.falseAlarm(player)
    }
    if (action.kind !== 'emergency' || !actions.emergency) return
    player.emergencies--
    this.callMeeting(player, null)
  }

  place(id: string, { x, y }: Point): void {
    const player = this.players.get(id)
    if (!player || !Number.isFinite(x) || !Number.isFinite(y)) return
    player.x = x
    player.y = y
    player.input = { x: 0, y: 0 }
    this.revision++
  }

  // What nobody sees but the game: the roles and the places of everyone.
  inspect(): Inspected[] {
    return this.all().map(({ id, bot, role, alive, x, y }) => ({ id, bot, role, alive, x, y }))
  }

  step(dt: number): void {
    const before = this.landmarks()
    this.clock += dt
    this.advanceTime(dt)
    if (this.landmarks() !== before) this.revision++
  }

  // The horror universe fills the Terror with time; the tutorial never has one.
  private hasTerror(): boolean {
    return this.current.universe === 'horror' && !this.directed
  }

  // The aliens of the science-fiction universe; the tutorial never has any.
  private hasAliens(): boolean {
    return this.current.universe === 'science-fiction' && !this.directed
  }

  private stepAliens(dt: number): void {
    if (this.phase !== 'playing' || !this.hasAliens()) return
    stepSeizure(this.all(), this.monsters, false, dt)
    this.aliens.step(this.monsters, this.hive, dt)
  }

  private cocoon(id: string): boolean {
    const player = this.players.get(id)
    if (!player || player.seized !== null || player.grace > 0) return false
    player.seized = 0
    player.freed = 0
    player.cocooned = true
    return true
  }

  // The stations a melter may spoil: those of the tasks left to do and of the sabotages that are not running.
  private corrodible(): Point[] {
    const tasks = this.all().flatMap((p) => (p.alive && p.role === 'crewmate' ? p.tasks.flatMap((task) => stationOf(task) ?? []) : []))
    const repairs = Object.entries(this.current.sabotage).flatMap(([kind, stations]) => (kind === this.sabotage?.kind ? [] : stations))
    return [...tasks, ...repairs]
  }

  private isCorroded(station: Point): boolean {
    return this.hive.corroded.some((spot) => distance(spot, station) === 0)
  }

  // The ultrasonic beacon a player stands at and can use, if any.
  private beaconAt(player: Player): number {
    if (!this.hasAliens() || this.phase !== 'playing') return -1
    return this.current.beacons.findIndex((beacon, index) => this.hive.beacons[index] === 0 && distance(player, beacon) <= TASK_RANGE)
  }

  // Sends the lurker back to the ducts and drives the melter to the far side of the station.
  private pulse(player: Player): void {
    const index = this.beaconAt(player)
    if (index < 0) return
    this.hive.beacons[index] = BEACON_RECHARGE
    this.monsters.forEach((alien) => {
      if (alien.kind === 'lurker') return this.aliens.hide(alien, BEACON_DUCT_SECONDS)
      if (alien.kind !== 'melter') return
      const spawns = this.current.monsters.filter(({ kind }) => kind === alien.kind)
      const [far] = farthestFirst(spawns, [player])
      if (far) Object.assign(alien, { x: far.x, y: far.y, moving: false, timer: CORROSION_COOLDOWN + BEACON_STUN_SECONDS })
    })
  }

  private stepTerror(dt: number): void {
    if (this.phase !== 'playing' || !this.hasTerror()) return
    this.signs = this.signs.map((seconds) => Math.max(0, seconds - dt))
    const sick = this.stepInfection(dt)
    this.stepTentacles(dt)
    const dazed = this.stepMadness(dt)
    const rising =
      TERROR_MAX / (TERROR_FILL_MINUTES[this.settings.dread] * 60) + sick * INFECTED_TERROR_PER_SECOND + dazed * AURA_TERROR_PER_SECOND
    this.terror = Math.min(TERROR_MAX, this.terror + rising * dt)
    if (this.terror >= TERROR_MAX) return this.end('nobody', 'awakening')
    this.terrorDoorsIn = Math.max(0, this.terrorDoorsIn - dt)
    if (this.terror >= TERROR_DOORS && !this.doors && this.terrorDoorsIn === 0) this.slam()
  }

  private stepTentacles(dt: number): void {
    const awake = this.terror >= TERROR_WAKING || this.sabotage?.kind === 'lights'
    this.terror = Math.min(TERROR_MAX, this.terror + stepSeizure(this.all(), this.monsters, awake, dt))
  }

  private stepMadness(dt: number): number {
    return stepExposure(this.all(), this.monsters, dt, (player) => this.phantomFor(player))
  }

  private inAura(player: Point): boolean {
    return inAura(this.monsters, player)
  }

  // A body of someone else, lying near the player.
  private phantomFor(player: Player): Player['phantom'] {
    const others = this.all().filter((p) => p !== player && !p.waiting)
    const victim = others[Math.floor(this.random() * others.length)]
    if (!victim) return null
    const angle = this.random() * Math.PI * 2
    const spot = freeNear(this.current, { x: player.x + Math.cos(angle) * 2.5, y: player.y + Math.sin(angle) * 2.5 })
    return { x: spot.x, y: spot.y, as: victim.id, seconds: HALLUCINATION_SECONDS }
  }

  private falseAlarm(player: Player): void {
    player.phantom = null
    this.terror = Math.min(TERROR_MAX, this.terror + FALSE_ALARM_TERROR)
  }

  private release(player: Player, grace: number): void {
    release(player, grace)
  }

  private stepInfection(dt: number): number {
    const { sick, lost } = stepIncubation(this.all(), dt)
    if (lost) this.checkVictory()
    return sick
  }

  // A prowler's touch: a player who is healthy, not immune and not protected falls ill.
  // Whether the touch had a chance to take: false when a bodyguard foiled it.
  infect(id: string): boolean {
    const player = this.players.get(id)
    if (!player?.alive || player.waiting || player.infected !== null || player.immune > 0) return true
    if (this.powers.foiled(player)) return false
    player.infected = 0
    return true
  }

  // From the doors threshold, the Terror shuts the doors of a room at random from time to time.
  private slam(): void {
    this.terrorDoorsIn = TERROR_DOORS_EVERY
    const rooms = Object.keys(this.current.rooms)
    this.shutRoom(rooms[Math.floor(this.random() * rooms.length)]!)
  }

  private conditionOf(player: Player): 'healthy' | 'sick' | 'lost' {
    const stage = stageOf(player.infected)
    if (stage === 3) return 'lost'
    return stage === 2 ? 'sick' : 'healthy'
  }

  // To the living a mimic is a player like another; only ghosts see it for what it is.
  private monstersFor(self: Player | undefined, omniscient: boolean): MonsterView[] {
    return this.monsters
      .filter((monster) => monster.duct !== 'hidden')
      .filter((monster) => omniscient || (monster.kind !== 'mimic' && !!self && !self.waiting && this.watches(self, monster)))
      .map(viewOfMonster)
  }

  private mimicsFor(self: Player | undefined, omniscient: boolean): PlayerState[] {
    if (omniscient || !self || self.waiting) return []
    return this.mimicStates((monster) => this.watches(self, monster))
  }

  private mimicStates(seen: (point: Point) => boolean): PlayerState[] {
    return this.monsters
      .filter((monster) => monster.kind === 'mimic' && monster.as && seen(monster))
      .map(({ id, x, y, angle, moving, as }) => ({ id, x, y, angle, moving, ghost: false, vented: false, disguise: as! }))
  }

  private terrorFor(self: Player | undefined, omniscient: boolean): number | null {
    if (!this.hasTerror() || (this.phase !== 'playing' && this.phase !== 'meeting')) return null
    if (!omniscient && self && this.sabotage?.kind === 'communications') return null
    return Math.floor(this.terror)
  }

  private landmarks(): string {
    return `${this.phase}|${this.players.size}|${this.sabotage?.kind}|${this.doors?.room}|${this.current.id}|${!!this.buildingVote}|${this.meeting?.stage ?? ''}`
  }

  private advanceTime(dt: number): void {
    this.expire(dt)
    this.stepBuildingVote(dt)
    if (this.phase === 'playing' || this.phase === 'meeting') {
      this.record?.tick(dt)
      this.stepPredictions(dt)
    }
    if (this.phase === 'meeting') return this.stepMeeting(dt)
    if (this.phase === 'ended') return
    this.emergencyCooldown = Math.max(0, this.emergencyCooldown - dt)
    this.sabotageCooldown = Math.max(0, this.sabotageCooldown - dt)
    this.stepDoors(dt)
    this.director.tick(dt)
    this.players.forEach((player) => {
      if (!player.connected || player.vent) return
      if (player.waiting) return this.walk(player, dt)
      player.killCooldown = Math.max(0, player.killCooldown - dt)
      if (player.brain) player.input = this.director.steer(player as Player & { brain: Bot }, dt)
      this.walk(player, dt)
    })
    this.stopWatching()
    this.stepFollowing(dt)
    this.players.forEach((player) => {
      if (this.phase !== 'playing' || !player.connected || !player.brain) return
      this.director.act(player as Player & { brain: Bot }, dt)
    })
    this.stepSabotage(dt)
    this.stepTerror(dt)
    if (this.phase === 'playing' && this.hasTerror()) {
      this.prowlers.step(this.monsters, dt)
      this.drifters.step(this.monsters, dt)
      this.monsters = this.mimics.step(this.monsters, dt)
    }
    this.stepAliens(dt)
    this.powers.tick(dt, this.phase === 'lobby')
  }

  snapshotFor(selfId: string): Snapshot {
    const self = this.players.get(selfId)
    const all = this.all()
    const dead = !!self && !self.alive
    const spectating = !!self?.waiting && this.phase !== 'lobby'
    const omniscient = dead || spectating
    const impostor = self?.role === 'impostor'
    // Inside the aura of a madness creature, nobody else can be told by name or colour.
    const blurred = this.phase === 'playing' && !!self && self.alive && !self.waiting && this.hasTerror() && this.inAura(self)
    return {
      phase: this.phase,
      building: this.current.id,
      buildingVote: this.buildingVote?.viewFor(selfId) ?? null,
      selfId,
      successor: this.successor(),
      settings: this.settings,
      identityChanges: this.identityChanges,
      roster: all
        .filter((p) => !p.waiting || p === self || omniscient)
        .map(({ id, name, color, outfit, bot, connected, waiting, alive, announced }) => ({
          id,
          name: blurred && id !== selfId ? BLURRED_NAME : name,
          color: blurred && id !== selfId ? BLURRED_COLOR : color,
          outfit,
          bot,
          connected,
          waiting,
          dead: !alive && (omniscient || announced || this.phase === 'ended'),
        })),
      players: [...this.visibleTo(self, all).map((player) => this.stateOf(player, self)), ...this.mimicsFor(self, omniscient)],
      bodies: this.bodies
        .filter((body) => this.revealAll || omniscient || (!!self && !self.waiting && this.watches(self, body)))
        .map(({ id, x, y }) => ({ id, x, y }))
        .concat(self?.phantom ? [{ id: self.phantom.as, x: self.phantom.x, y: self.phantom.y }] : []),
      role: self?.role ?? null,
      special: self?.special ?? null,
      lover: self?.lover ?? null,
      notebook: self ? this.powers.notebook(selfId) : [],
      trail: self ? this.powers.trailOf(selfId) : [],
      disruptions: self?.disruptions ?? 0,
      alive: !dead,
      spectating,
      partners: impostor ? all.filter((p) => p !== self && p.role === 'impostor').map((p) => p.id) : [],
      actions: this.actionsFor(self),
      tasks: this.phase === 'lobby' ? practice(this.current).map(viewOf) : self && !isLost(self) ? self.tasks.map(viewOf) : [],
      condition: self ? this.conditionOf(self) : 'healthy',
      seized: self?.seized != null,
      cocooned: !!self?.cocooned,
      resin: this.hive.resin.filter((spot) => this.shows(self, omniscient, spot)).map(({ x, y }) => ({ x, y })),
      corroded: this.hive.corroded.map(({ x, y }) => ({ x, y })),
      progress: this.progress() ?? 0,
      monsters: this.monstersFor(self, omniscient),
      terror: this.terrorFor(self, omniscient),
      sight: self ? this.sightOf(self) : SIGHT_RANGE,
      sabotage: this.sabotage?.view(this.current) ?? null,
      doors: this.doors && { room: this.doors.room, seconds: Math.ceil(this.doors.seconds), melted: this.hive.melted },
      vent: this.ventView(self),
      surveillance: this.surveillanceFor(self),
      clock: this.clock,
      watched: this.all().flatMap((p) => p.watching ?? []),
      following: self?.following?.id ?? null,
      viewpoint: self?.following ? { x: self.following.x, y: self.following.y } : null,
      predictions: omniscient && (this.phase === 'playing' || this.phase === 'meeting') ? this.predictions.view() : null,
      ghostChat: omniscient && this.phase === 'playing' ? this.ghostChat.view() : null,
      meeting: this.meeting?.viewFor(selfId, omniscient, self?.special === 'archivist', this.ghostChat.history()) ?? null,
      winner: this.winner,
      roles: this.phase === 'ended' ? Object.fromEntries(all.flatMap((p) => (p.role ? [[p.id, p.role]] : []))) : null,
      specials: this.phase === 'ended' ? Object.fromEntries(all.flatMap((p) => (p.special ? [[p.id, p.special]] : []))) : null,
      summary: this.phase === 'ended' ? this.summary : null,
    }
  }

  private shows(self: Player | undefined, omniscient: boolean, spot: Point): boolean {
    return omniscient || (!!self && !self.waiting && this.watches(self, spot))
  }

  private stateOf(player: Player, self: Player | undefined): PlayerState {
    return {
      id: player.id,
      x: player.x,
      y: player.y,
      angle: player.angle,
      moving: player.moving,
      ghost: !player.alive || player.waiting,
      vented: !!player.vent,
      performing: this.performanceOf(player),
      ...(stageOf(player.infected) === 2 && player !== self ? { glow: true as const } : {}),
      ...(player.seized !== null ? { held: true as const } : {}),
      ...(player.cocooned ? { cocoon: true as const } : {}),
      ...(player.disguise ? { disguise: player.disguise.as } : {}),
    }
  }

  // Ghosts and hidden players are never filmed.
  private surveillanceFor(self: Player | undefined): SurveillanceView | null {
    const camera = self && this.current.cameras.find(({ index }) => index === self.watching)
    if (!camera) return null
    const range = this.cameraRange(camera)
    // The communications sabotage cuts the picture.
    if (this.sabotage?.kind === 'communications') return { camera: camera.index, range, players: [], bodies: [], monsters: [] }
    const filmed = (point: Point) => films(this.current, camera, this.clock, point, range, this.shut())
    return {
      camera: camera.index,
      range,
      players: [
        ...this.all()
          .filter((p) => !p.waiting && p.alive && !p.vent && filmed(p))
          .map((player) => this.stateOf(player, self)),
        ...this.mimicStates(filmed),
      ],
      bodies: this.bodies.filter(filmed).map(({ id, x, y }) => ({ id, x, y })),
      monsters: this.monsters
        .filter((monster) => monster.kind !== 'mimic' && monster.duct !== 'hidden' && filmed(monster))
        .map(viewOfMonster),
    }
  }

  // Unless unlimited, cameras see as far as a crewmate would, whoever is watching.
  private cameraRange({ room }: Camera): number {
    if (!this.settings.cameraSightLimit) return UNLIMITED_SIGHT_RANGE
    const unsettled = this.hasTerror() && this.terror >= TERROR_WAKING
    const dark = this.sabotage?.kind === 'lights' || this.powers.darkRoom === room
    return (dark ? DARK_SIGHT_RANGE : SIGHT_RANGE) * (unsettled ? TERROR_SIGHT_FACTOR : 1)
  }

  // Who hears whom, among the connected humans who turned voice chat on.
  hearing(): Map<string, Map<string, number>> {
    const voices = this.all()
      .filter((p) => !p.bot && p.connected && p.voice && !isLost(p))
      .map(({ id, x, y, alive, waiting, vent, following }) => ({
        id,
        // A ghost speaks everywhere but listens from the place it looks at.
        x: following?.x ?? x,
        y: following?.y ?? y,
        ghost: !alive || waiting,
        vented: !!vent,
        muted: this.phase === 'meeting' && this.meeting?.muted.has(id),
      }))
    return hearing(this.current, this.phase, voices)
  }

  private all(): Player[] {
    return [...this.players.values()]
  }

  private assignRoles(players: Player[]): void {
    const count = players.length >= TWO_IMPOSTOR_PLAYERS ? this.settings.impostors : 1
    const shuffled = players
      .map((player) => ({ player, order: this.forcedRoles.get(player.id) === 'impostor' ? -1 : this.random() }))
      .sort((a, b) => a.order - b.order)
      .map(({ player }) => player)
    const eligible = shuffled.filter((p) => this.forcedRoles.get(p.id) !== 'crewmate')
    const impostors = new Set(eligible.slice(0, count))
    players.forEach((player) => (player.role = impostors.has(player) ? 'impostor' : 'crewmate'))
  }

  private assignSpecials(players: Player[]): void {
    const { specials, lovers } = drawRoles(
      players.map(({ id, role }) => ({ id, role: role!, forced: this.forcedRoles.has(id) })),
      this.settings.roles,
      this.settings.loversChance,
      this.random,
    )
    players.forEach((player) => {
      player.special = specials.get(player.id) ?? null
      player.lover = null
    })
    if (!lovers) return
    const [first, second] = lovers.map((id) => this.players.get(id)!)
    first.lover = second.id
    second.lover = first.id
  }

  private walk(player: Player, dt: number): void {
    if (player.seized !== null) player.input = { x: 0, y: 0 }
    const { x, y } = player.input
    player.moving = x !== 0 || y !== 0
    if (!player.moving) return
    player.angle = Math.atan2(y, x)
    const step = player.alive && !player.waiting ? move : float
    const from = { x: player.x, y: player.y }
    const boost = player.alive && player.special === 'sprinter' ? this.settings.sprinterBoost : 0
    const stuck = player.alive && this.hive.resin.some((spot) => distance(spot, player) <= RESIN_RADIUS)
    const speed = PLAYER_SPEED * (1 + boost / 100) * (stuck ? RESIN_SLOWDOWN : 1)
    Object.assign(player, step(this.current, player, x * speed * dt, y * speed * dt, this.shut()))
    if (this.phase === 'playing') this.record?.walk(player.id, distance(from, player))
  }

  private actionsFor(player: Player | undefined): Actions {
    const none = {
      kill: null,
      killCooldown: 0,
      report: false,
      emergency: false,
      use: null,
      repair: false,
      seal: false,
      free: null,
      pulse: false,
      vent: false,
      screen: false,
      sabotage: false,
      sabotageCooldown: 0,
      doors: false,
      doorsCooldown: 0,
      power: null,
    }
    if (!player || player.waiting) return none
    const power = this.powers.view(player, this.phase === 'lobby')
    if (this.phase === 'lobby') {
      const use = this.taskAt(player, practice(this.current))?.id ?? null
      const base = { ...none, use, power, screen: this.atScreen(player) }
      if (player.role !== 'impostor') return base
      return this.impostorActions(base, player)
    }
    if (this.phase === 'meeting') return { ...none, power }
    if (this.phase !== 'playing') return none
    const impostor = player.role === 'impostor'
    // Ghosts keep working on their tasks, and dead impostors keep sabotaging.
    const remote = {
      ...none,
      power,
      screen: this.atScreen(player),
      use: impostor || isLost(player) ? null : (this.taskAt(player)?.id ?? null),
      sabotage: impostor && !this.sabotage && this.sabotageCooldown === 0 && !this.powers.darkRoom,
      sabotageCooldown: impostor ? Math.ceil(this.sabotageCooldown) : 0,
      doors: impostor && this.settings.doorsSabotage && !this.doors && this.doorsCooldown === 0,
      doorsCooldown: impostor ? Math.ceil(this.doorsCooldown) : 0,
    }
    if (!player.alive) return remote
    if (player.vent) return { ...remote, screen: false, vent: true, killCooldown: Math.ceil(player.killCooldown) }
    return {
      ...remote,
      repair: this.canRepair(player),
      seal: this.signAt(player) >= 0,
      pulse: this.beaconAt(player) >= 0,
      free: player.seized === null ? (this.seizedNear(player)?.id ?? null) : null,
      vent: impostor && !!ventNear(this.current.vents, player),
      kill: player.killCooldown > 0 || player.special === 'valet' ? null : (this.victimOf(player)?.id ?? null),
      killCooldown: impostor ? Math.ceil(player.killCooldown) : 0,
      report: !!this.reportable(player) || this.nearPhantom(player),
      emergency:
        player.emergencies > 0 &&
        this.emergencyCooldown === 0 &&
        this.sabotage?.kind !== 'boiler' &&
        distance(player, this.current.spawn) <= BUTTON_RANGE,
    }
  }

  // Exploring the lobby as an impostor: vents and sabotage work, nothing else does.
  private impostorActions(base: Actions, player: Player): Actions {
    const vent = !!player.vent || !!ventNear(this.current.vents, player)
    return {
      ...base,
      vent,
      repair: this.canRepair(player),
      sabotage: !this.sabotage && !this.powers.darkRoom,
      doors: this.settings.doorsSabotage && !this.doors,
    }
  }

  // The lobby lets anyone try the screens, whatever the settings.
  private atScreen(player: Player): boolean {
    const offered = this.phase === 'lobby' || this.settings.surveillance
    return offered && !isLost(player) && this.current.screens.some((screen) => distance(player, screen) <= TASK_RANGE)
  }

  private releaseViews(): void {
    this.players.forEach((player) => {
      player.watching = null
      player.following = null
    })
  }

  private follow(ghost: Player, id: string | null): void {
    if (this.phase !== 'playing' || ghost.alive) return
    const target = this.livingOf(id)
    ghost.following = target ? follow(target.id, target) : null
  }

  private stepFollowing(dt: number): void {
    this.players.forEach((player) => {
      if (player.following) player.following = stepFollowing(player.following, this.livingOf(player.following.id), dt)
    })
  }

  private stepPredictions(dt: number): void {
    this.predictions.tick(dt)
    this.predictions.prune(
      (id) => this.players.get(id)?.alive === false,
      (id) => !!this.livingOf(id),
    )
  }

  private predict(ghost: Player, about: 'victim' | 'ejected', target: string | null | undefined): void {
    if (ghost.alive || ghost.bot || (this.phase !== 'playing' && this.phase !== 'meeting')) return
    if (target && !this.livingOf(target)) return
    if (about === 'victim') return this.predictions.predictVictim(ghost.id, target ?? undefined)
    // Once voting opens, the votes cast would give the answer away.
    if (this.meeting && this.meeting.stage !== 'discussion') return
    this.predictions.predictEjected(ghost.id, target)
  }

  private livingOf(id: string | null): Player | undefined {
    const player = id === null ? undefined : this.players.get(id)
    return player?.alive && !player.waiting ? player : undefined
  }

  private stopWatching(): void {
    this.players.forEach((player) => {
      if (player.watching !== null && !this.actionsFor(player).screen) player.watching = null
    })
  }

  private seizedNear(player: Player): Player | undefined {
    return this.all().find((p) => p !== player && p.alive && p.seized !== null && distance(p, player) <= FREEING_RANGE)
  }

  // The elder sign a player stands at and can use, if any.
  private signAt(player: Player): number {
    if (!this.hasTerror() || this.phase !== 'playing') return -1
    return this.current.elderSigns.findIndex((sign, index) => this.signs[index] === 0 && distance(player, sign) <= TASK_RANGE)
  }

  private seal(player: Player): void {
    const index = this.signAt(player)
    if (index < 0) return
    this.signs[index] = ELDER_SIGN_RECHARGE
    this.terror = Math.max(0, this.terror - ELDER_SIGN_TERROR)
    this.record?.seal(player.id)
    if (!isCurable(player)) return
    player.infected = null
    player.immune = IMMUNITY_SECONDS
    this.terror = Math.max(0, this.terror - CURE_TERROR)
    this.record?.cure(player.id)
  }

  private canRepair(player: Player): boolean {
    const kind = this.sabotage?.kind
    if (!kind || kind === 'boiler') return false
    const station = this.current.sabotage[kind][0]!
    return !this.isCorroded(station) && isAt(player, station)
  }

  // Impostors never show anything, which is what makes a visual task a proof.
  private performanceOf(player: Player): Performance | undefined {
    if (!this.settings.visualTasks || !player.working || player.waiting || player.role === 'impostor') return
    if (this.phase !== 'playing' && this.phase !== 'lobby') return
    if (this.sabotage?.kind === 'communications') return
    const tasks = this.phase === 'lobby' ? practice(this.current) : player.tasks
    const task = tasks.find((t) => t.id === player.working)
    if (!task || !isVisual(task.kind)) return
    const station = stationOf(task)
    if (!station || distance(player, station) > TASK_RANGE) return
    return { kind: task.kind, station }
  }

  private taskAt(player: Player, tasks = player.tasks): Task | undefined {
    return tasks.find((task) => {
      const station = stationOf(task)
      return station && !this.isCorroded(station) && distance(player, station) <= TASK_RANGE
    })
  }

  private advance(player: Player, taskId: string): void {
    if (isLost(player)) return
    const task = player.tasks.find((t) => t.id === taskId)
    if (!task || !stationOf(task)) return
    // A lesson must not end by the bots finishing their tasks.
    if (this.directed && player.bot && task.step + 1 >= task.stations.length) return
    task.step++
    if (this.phase === 'playing') this.record?.stepDone(player.id, pointsOf(task))
    this.checkVictory()
  }

  private progress(): number | null {
    // The steps a lost crewmate has not done any more are left out of the total.
    const tasks = this.all().flatMap((p) => {
      if (p.role !== 'crewmate' || p.waiting) return []
      return isLost(p) ? p.tasks.map((task) => ({ ...task, stations: task.stations.slice(0, task.step) })) : p.tasks
    })
    return progressOf(tasks)
  }

  private victimOf(killer: Player): Player | undefined {
    if (killer.role !== 'impostor') return undefined
    return this.all()
      .filter((p) => p.role === 'crewmate' && p.alive && !p.waiting && !this.powers.isPoisoned(p.id))
      .filter((p) => distance(killer, p) <= KILL_RANGE && canSee(this.current, killer, p, undefined, this.shut()))
      .sort((a, b) => distance(killer, a) - distance(killer, b))[0]
  }

  private nearPhantom(player: Player): boolean {
    return !!player.phantom && distance(player, player.phantom) <= REPORT_RANGE
  }

  private reportable(player: Player): Body | undefined {
    return this.bodies.find((body) => distance(player, body) <= REPORT_RANGE && this.watches(player, body))
  }

  private kill(killer: Player, victim: Player): void {
    killer.killCooldown = this.settings.killCooldown
    if (this.powers.foiled(victim)) return
    killer.disguise = null
    if (killer.special === 'poisoner') return this.powers.poison(killer, victim, this.settings.poisonSeconds)
    this.director.witness(killer, 'sawKill', killer, victim)
    this.powers.killed(killer, victim)
    killer.x = victim.x
    killer.y = victim.y
    this.slay(killer.id, victim)
    this.checkVictory()
  }

  // A slow poison catches its victim wherever they stand.
  private murder(killerId: string, victim: Player): void {
    const killer = this.players.get(killerId)
    if (killer) this.powers.killed(killer, victim)
    this.slay(killerId, victim)
    this.checkVictory()
  }

  private slay(killerId: string, victim: Player): void {
    slay(this.graveyard(), killerId, victim)
    this.predictions.murdered(victim.id).forEach((id) => this.record?.predicted(id))
  }

  private graveyard(): Graveyard {
    return {
      phase: this.phase,
      players: this.players,
      bodies: this.bodies,
      record: this.record,
      dropFakeOf: (id) => this.powers.dropFakeOf(id),
    }
  }

  private revive(player: Player): void {
    player.alive = true
    player.following = null
    player.ejected = false
    player.announced = false
    player.killCooldown = Math.min(OPENING_KILL_COOLDOWN, this.settings.killCooldown)
    const { x, y } = this.current.spawn
    Object.assign(player, { x, y })
    this.record?.revive(player.id)
  }

  // The Terror shortens everyone's sight from its waking threshold, on top of the darkness.
  private sightOf(player: Player): number {
    const unsettled = this.hasTerror() && this.terror >= TERROR_WAKING
    const dazed = this.hasTerror() && player.alive && !player.waiting && this.inAura(player)
    return this.plainSightOf(player) * (unsettled ? TERROR_SIGHT_FACTOR : 1) * (dazed ? AURA_SIGHT_FACTOR : 1)
  }

  private plainSightOf(player: Player): number {
    if (player.role === 'impostor') return IMPOSTOR_SIGHT_RANGE
    if (this.sabotage?.kind === 'lights') return DARK_SIGHT_RANGE
    const dark = this.powers.darkRoom
    const here = dark ? locate(this.current, player) : null
    return here && 'room' in here && here.room === dark ? DARK_SIGHT_RANGE : SIGHT_RANGE
  }

  private watches(viewer: Player, target: Point): boolean {
    return canSee(this.current, viewer, target, this.sightOf(viewer), this.shut())
  }

  private startSabotage(player: Player, kind: SabotageKind): void {
    if (!offeredSabotages(this.settings, this.current).includes(kind)) return
    this.sabotage = new Sabotage(kind)
    if (this.phase === 'playing') this.record?.sabotage(player.id)
  }

  private shut(): Shut {
    const shut = shutBy(this.doors?.room, this.current)
    if (!this.hive.melted.length) return shut
    return new Set([...shut].filter((cell) => !this.hive.melted.includes(cell)))
  }

  private closeDoors(player: Player, room: string): void {
    if (!this.shutRoom(room)) return
    if (this.phase === 'playing') this.record?.sabotage(player.id)
  }

  private shutRoom(room: string): boolean {
    const doors = doorsOf(room, this.current)
    if (!doors.length) return false
    this.doors = { room, seconds: DOORS_SECONDS }
    const shut = this.shut()
    this.all()
      .filter((p) => p.alive && !p.waiting && !p.vent && caughtIn(this.current, p, shut))
      .forEach((p) =>
        Object.assign(
          p,
          clearOf(p, doors, ({ x, y }) => !collides(this.current, x, y, shut)),
        ),
      )
    return true
  }

  private stepDoors(dt: number): void {
    this.doorsCooldown = Math.max(0, this.doorsCooldown - dt)
    if (!this.doors) return
    this.doors.seconds -= dt
    if (this.doors.seconds > 0) return
    this.doors = null
    this.doorsCooldown = SABOTAGE_COOLDOWN
  }

  private repair(): void {
    this.sabotage = null
    this.sabotageCooldown = SABOTAGE_COOLDOWN
  }

  private stepSabotage(dt: number): void {
    if (!this.sabotage || !this.isRoaming()) return
    const outcome = this.sabotage.step(
      this.current,
      dt,
      this.all().filter((p) => p.alive && !p.waiting && !p.vent),
    )
    if (outcome === 'repaired') this.repair()
    if (outcome !== 'exploded') return
    if (this.phase === 'lobby') return this.repair()
    this.end('impostor', 'boiler')
  }

  private toggleVent(player: Player): void {
    if (player.vent) return void (player.vent = null)
    const vent = ventNear(this.current.vents, player)!
    this.director.witness(player, 'sawVent', player)
    this.powers.entersVent(player)
    if (this.phase === 'playing') this.record?.vent(player.id)
    this.enterVent(player, vent)
    player.vent = vent
  }

  private crawl(player: Player, to: number): void {
    const target = this.current.vents[to]
    if (!this.isRoaming() || !player.vent || !target || !linkedTo(this.current.vents, player.vent).includes(target)) return
    this.enterVent(player, target)
    player.vent = target
  }

  private enterVent(player: Player, { x, y }: Vent): void {
    Object.assign(player, { x, y, moving: false, input: { x: 0, y: 0 } })
  }

  private ventView(player: Player | undefined): VentView | null {
    if (!player?.vent) return null
    return { inside: true, exits: linkedTo(this.current.vents, player.vent) }
  }

  private callMeeting(caller: Player, found: Corpse | null): void {
    // A fake body calls a meeting with no victim.
    const body = found && !found.fake ? found : undefined
    this.phase = 'meeting'
    // A meeting stops the countdown of the boiler; the lights stay out.
    if (this.sabotage?.kind === 'boiler') this.repair()
    this.doors = null
    this.releaseViews()
    this.meeting = new Meeting(caller.id, body?.id ?? null, this.settings, this.silenced())
    this.ghostChat.settle()
    this.powers.meetingCalled()
    this.record?.callMeeting(caller.id, !!body)
    this.all().forEach((player) => this.release(player, 0))
    this.monsters = this.monsters.filter(({ kind }) => kind !== 'mimic')
    this.players.forEach((player) => {
      player.announced = !player.alive
      player.input = { x: 0, y: 0 }
      player.moving = false
    })
    this.director.recall(body)
    this.bodies = []
  }

  // Those who cannot speak in a meeting: whoever a black widow silenced, and the lost.
  private silenced(): Set<string> {
    const muted = this.powers.mutedPlayers()
    this.all().forEach((player) => isLost(player) && muted.add(player.id))
    return muted
  }

  private stepMeeting(dt: number): void {
    const meeting = this.meeting!
    this.director.deliberate(meeting, dt)
    const done = meeting.step(
      dt,
      this.all().filter((p) => !p.waiting && !isLost(p)),
      (id) => this.players.get(id)?.role ?? null,
      (id) => this.players.get(id)?.special ?? null,
      (id) => this.players.has(id),
    )
    if (!done) return
    if (meeting.result) {
      this.record?.votes(meeting.result.votes, (id) => this.players.get(id)?.role ?? null)
      this.powers.evaluate(meeting, meeting.result.ejected)
      this.predictions.voted(meeting.result.ejected).forEach((id) => this.record?.predicted(id))
    }
    const ejected = meeting.result?.ejected ? this.players.get(meeting.result.ejected) : undefined
    if (ejected) {
      ejected.alive = false
      ejected.ejected = true
      ejected.announced = true
      this.record?.eject(ejected.id)
      heartbreak(this.graveyard(), ejected)
    }
    this.meeting = null
    this.record?.adjourn()
    this.phase = 'playing'
    this.powers.adjourned()
    this.director.adjourn()
    this.gather()
    this.resetMimics(false)
    if (ejected?.special === 'jester') return this.end('jester', 'jester', ejected.id)
    this.checkVictory()
  }

  private vote(voter: Player, target: string | null): void {
    if (!this.meeting || !voter.alive || isLost(voter)) return
    if (target !== null && !this.players.get(target)?.alive) return
    this.meeting.vote(voter.id, target)
  }

  private skipDiscussion(player: Player): void {
    if (!this.meeting || !player.alive || player.bot) return
    this.meeting.skipDiscussion(player.id)
  }

  private isRoaming(): boolean {
    return this.phase === 'playing' || this.phase === 'lobby'
  }

  private practiceRole(player: Player, practice: PracticeRole): void {
    if (this.phase !== 'lobby') return
    const special = practice && practice !== 'impostor' ? practice : null
    player.role = special ? teamOf(special) : practice === 'impostor' ? 'impostor' : null
    player.special = special
    if (player.role !== 'impostor') player.vent = null
    this.bodies = []
    this.powers.ready(player, true)
  }

  private usePower(player: Player, action: Extract<Action, { kind: 'power' }>): void {
    if (!player.special || (this.phase !== 'playing' && this.phase !== 'meeting' && this.phase !== 'lobby')) return
    this.powers.use(player, action, this.phase === 'lobby')
  }

  private bet(gambler: Player, target: string | null): void {
    if (gambler.special !== 'gambler' || !gambler.alive || !this.meeting) return
    if (target !== null && !this.players.get(target)?.alive) return
    this.meeting.bet(gambler.id, target)
  }

  private voters(): string[] {
    return this.all()
      .filter((p) => !p.bot && p.connected && !p.waiting)
      .map((p) => p.id)
  }

  private canChangeBuilding(): boolean {
    return this.phase === 'lobby' || this.phase === 'ended'
  }

  private proposeBuilding(player: Player, id: string): void {
    if (!this.canChangeBuilding() || this.buildingVote || player.bot) return
    if (!BUILDING_IDS.includes(id) || id === this.current.id) return
    this.buildingVote = new BuildingVote(id, player.id)
  }

  private voteBuilding(player: Player, agree: boolean): void {
    if (!this.buildingVote || player.bot) return
    this.buildingVote.cast(player.id, !!agree)
  }

  private stepBuildingVote(dt: number): void {
    const vote = this.buildingVote
    if (!vote) return
    if (!this.canChangeBuilding()) return void (this.buildingVote = null)
    const outcome = vote.step(dt, this.voters())
    if (!outcome) return
    this.buildingVote = null
    if (outcome === 'accepted') this.changeBuilding(vote.building)
  }

  private changeBuilding(id: string): void {
    this.current = BUILDINGS[id] ?? this.current
    this.all().forEach((player) => {
      player.outfit = player.wardrobe[this.current.universe]
    })
    this.sabotage = null
    this.doors = null
    this.powers.buildingChanged()
    this.respawn()
  }

  private chat(player: Player, text: string): void {
    const trimmed = String(text).trim()
    if (!trimmed || (this.phase !== 'playing' && this.phase !== 'meeting')) return
    if (!player.alive || player.waiting) return this.ghostChat.say(player.id, trimmed, this.meeting?.elapsed ?? 0)
    this.meeting?.say({ from: player.id, text: trimmed }, false)
  }

  private remark(player: Player, remark: Remark, about: string | null, spot?: Spot): void {
    if (!this.meeting) return
    postRemark({ meeting: this.meeting, record: this.record, players: this.players, building: this.current }, player, remark, about, spot)
  }

  private expire(dt: number): void {
    this.players.forEach((player) => {
      if (player.connected) return
      player.away += dt
      player.moving = false
      if (player.away < REJOIN_SECONDS) return
      this.depart(player)
    })
  }

  private depart(player: Player): void {
    this.players.delete(player.id)
    if (this.phase === 'lobby' || this.phase === 'ended') return
    this.record?.desert(player.id)
    this.checkVictory(true)
  }

  private checkVictory(departed = false): void {
    if (this.phase === 'lobby' || this.phase === 'ended') return
    if (this.progress() === 1) return this.end('crewmate', 'tasks')
    const living = this.all().filter((p) => p.alive && !p.waiting)
    const impostors = living.filter((p) => p.role === 'impostor').length
    const crew = living.filter((p) => p.role === 'crewmate' && !isNeutral(p.special)).length
    if (impostors > 0 && impostors < crew) return
    if (impostors) return this.end('impostor', 'parity')
    this.end('crewmate', departed ? 'desertion' : 'ejection')
  }

  private end(winner: Winner, cause: VictoryCause, jester?: string): void {
    this.releaseViews()
    this.winner = winner
    this.phase = 'ended'
    this.meeting = null
    const winners = winner === 'nobody' ? new Set<string>() : this.winnersOf(winner, jester)
    this.summary = this.record?.summarize(cause, this.progress() ?? 0, winner, winners) ?? null
  }

  // The winning team, the neutrals who reached their goal, and lovers who are both alive.
  private winnersOf(winner: Winner, jester?: string): Set<string> {
    const present = this.all().filter((p) => !p.waiting)
    const winners = new Set<string>()
    present.forEach((p) => {
      if (p.role === winner && !isNeutral(p.special)) winners.add(p.id)
      if (this.powers.achieved.has(p.id) || p.id === jester) winners.add(p.id)
    })
    present.forEach((p) => {
      const lover = p.lover ? this.players.get(p.lover) : undefined
      if (p.alive && lover?.alive) winners.add(p.id)
    })
    return winners
  }

  private visibleTo(self: Player | undefined, all: Player[]): Player[] {
    const present = all.filter((p) => !p.waiting)
    if (this.revealAll || this.phase === 'lobby' || this.phase === 'ended') return present
    if (!self) return []
    if (self.waiting) return [...present, self]
    if (!self.alive) return present
    return present.filter((p) => p === self || (p.alive && !p.vent && this.watches(self, p)))
  }

  private gather(): void {
    this.bodies = []
    this.emergencyCooldown = EMERGENCY_COOLDOWN
    this.sabotageCooldown = OPENING_SABOTAGE_COOLDOWN
    this.doors = null
    this.doorsCooldown = OPENING_SABOTAGE_COOLDOWN
    this.players.forEach((player) => (player.killCooldown = Math.min(OPENING_KILL_COOLDOWN, this.settings.killCooldown)))
    this.respawn()
    this.placeMonsters()
  }

  // Monsters stand on the spawn points the farthest from the players, at the start and after every meeting.
  private placeMonsters(): void {
    this.prowlers.reset()
    this.drifters.reset()
    this.aliens.reset()
    Object.assign(this.hive, { resin: [], corroded: [], melted: [] })
    if (!this.hasTerror() && !this.hasAliens()) return void (this.monsters = [])
    const players = this.all().filter((player) => player.alive && !player.waiting)
    this.monsters = UNIVERSE_KINDS[this.current.universe].flatMap((kind) => {
      const spawns = this.current.monsters.filter((spawn) => spawn.kind === kind)
      return farthestFirst(spawns, players)
        .slice(0, DREAD_MONSTERS[this.settings.dread][kind])
        .map(({ x, y }, index) => ({ id: `${kind}-${index}`, kind, x, y, angle: 0, moving: false }))
    })
  }

  private resetMimics(first: boolean): void {
    this.mimics.reset(this.hasTerror() ? Math.min(DREAD_MONSTERS[this.settings.dread].mimic, this.current.maxMimics) : 0, first)
  }

  private respawn(): void {
    this.all().forEach((player, index) => this.spawn(player, index))
  }

  private spawn(player: Player, index: number): void {
    const ring = Math.floor(index / SPAWN_RING_SIZE)
    const bearing = ((index % SPAWN_RING_SIZE) / SPAWN_RING_SIZE + ring / (2 * SPAWN_RING_SIZE)) * Math.PI * 2
    const radius = SPAWN_RADIUS * (ring + 1)
    const { x, y } = this.current.spawn
    const spot = freeNear(this.current, { x: x + Math.cos(bearing) * radius, y: y + Math.sin(bearing) * radius })
    player.x = spot.x
    player.y = spot.y
    player.angle = bearing + Math.PI
    player.input = { x: 0, y: 0 }
    player.moving = false
    player.vent = null
    player.brain?.reset()
  }

  // A late joiner beyond capacity shares a look until the bot they replace has left.
  // The outfit is locked once a round starts, except for those waiting for the next one.
  private rename(player: Player, name: string): void {
    const kept = cleanName(name)
    if (!kept || kept === player.name) return
    const from = player.name
    player.name = kept
    this.recordIdentity(player)
    if (this.inRound(player)) this.announce({ kind: 'name', from, to: kept })
  }

  private recordIdentity({ id, name, outfit }: Player): void {
    this.record?.identify(id, name, outfit)
    if (!this.summary) return
    this.summary = { ...this.summary, players: this.summary.players.map((entry) => (entry.id === id ? { ...entry, name, outfit } : entry)) }
  }

  private inRound(player: Player): boolean {
    return this.phase !== 'lobby' && !player.waiting
  }

  private announce(change: Omit<IdentityChange, 'id'>): void {
    this.identityChanges = [...this.identityChanges, { id: ++this.identityCount, ...change }].slice(-IDENTITY_CHANGES_KEPT)
  }

  private dress(player: Player, wardrobe: Wardrobe, color: string | null): void {
    if (this.inRound(player)) return this.restyle(player, wardrobe)
    player.wardrobe = sanitizeWardrobe(wardrobe, player.wardrobe)
    player.outfit = player.wardrobe[this.current.universe]
    player.preferredColor = sanitizeColor(color)
    player.color = this.pickColor(player.preferredColor, player)
  }

  // The colour is the identity of a player and never changes during a round.
  private restyle(player: Player, wardrobe: Wardrobe): void {
    const before = JSON.stringify(player.outfit)
    player.wardrobe = sanitizeWardrobe(wardrobe, player.wardrobe)
    player.outfit = player.wardrobe[this.current.universe]
    this.recordIdentity(player)
    if (JSON.stringify(player.outfit) !== before) this.announce({ kind: 'outfit', from: player.name, to: player.name })
  }

  private pickColor(preferred: string | null, self?: Player): string {
    return pickColor(this.all(), this.random, preferred, self)
  }
}
