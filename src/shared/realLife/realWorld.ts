import { decode, encode } from '../core/codec'
import {
  EMERGENCIES_PER_PLAYER,
  EMERGENCY_COOLDOWN,
  MIN_PLAYERS,
  OPENING_KILL_COOLDOWN,
  OPENING_SABOTAGE_COOLDOWN,
  SABOTAGE_COOLDOWN,
  TWO_IMPOSTOR_PLAYERS,
} from '../core/config'
import { type Dress, sanitizeColor } from '../core/outfit'
import type { Phase, RoundSummary, Title, VictoryCause, Winner } from '../core/types'
import { cleanName, pickColor, wardrobeFor } from '../core/worldIdentity'
import type { BasePowersState } from '../roles/basePowers'
import { drawImpostors, drawRoles } from '../roles/draw'
import { type Graveyard, heartbreak, slay } from '../rules/death'
import { Meeting } from '../rules/meeting'
import { RoundRecord } from '../rules/roundRecord'
import { Sabotage } from '../rules/sabotage'
import { successorOf } from '../rules/succession'
import { budgetOf } from '../rules/taskDifficulty'
import { assignTasks, pointsOf, progressOf, stationOf, workOf } from '../rules/tasks'
import { verdict, winnersOf } from '../rules/victory'
import { badgeNumber, type Code, readCode, stationCode } from './codes'
import { GATHERING_SECONDS, MAX_REAL_PLAYERS, REVEAL_SECONDS, SCAN_ANSWER_SECONDS } from './limits'
import type { RealPlayer } from './realPlayer'
import { RealPowers } from './realPowers'
import { DEFAULT_REAL_SETTINGS, type RealSettings, sanitizeRealSettings } from './settings'
import { mechanicsOf, type Survey, sanitizeStation, stationFor, surveyed, surveyIssues, surveyWarnings, templatesOf } from './survey'
import {
  type Fate,
  type MeetingCall,
  type OpenTask,
  type OwnView,
  REAL_LIFE,
  type RealAction,
  type RealMeetingView,
  type RealPhase,
  type RealSabotage,
  type RealSave,
  type RealSnapshot,
  type RepairCode,
  type SabotageView,
  type ScanAnswer,
  type StartBlocker,
} from './types'

const CLASSES = { Meeting, RoundRecord, Sabotage }

// The other titles reward what does not exist in a real house.
const TITLES: Title[] = ['worker', 'detective']

const NOTHING: ScanAnswer = { kind: 'nothing' }

type Call = Pick<MeetingCall, 'caller' | 'body'>

interface Outcome {
  winner: Winner
  summary: RoundSummary
}

// Who has scanned each code of the boiler since it was sabotaged.
interface Repairs {
  boilerA: string[]
  boilerB: string[]
}

interface Pause {
  // Null for a host without a place.
  by: string | null
}

interface RealWorldState {
  phase: RealPhase
  timer: number
  settings: RealSettings
  players: Map<string, RealPlayer>
  host: string
  survey: Survey
  surveyor: string | null
  call: Call | null
  meeting: Meeting | null
  emergencyCooldown: number
  record: RoundRecord | null
  outcome: Outcome | null
  powers: BasePowersState
  sabotage: Sabotage | null
  repairs: Repairs
  sabotageCooldown: number
  pause: Pause | null
}

// The game of a real house: no position, no sight and no bot, only what the players tell their phones.
export class RealWorld {
  phase: RealPhase = 'lobby'
  // Seconds left in the phase, when it has an end.
  private timer = 0
  settings: RealSettings = DEFAULT_REAL_SETTINGS
  // Bumped by whatever a successor must not miss.
  revision = 0
  host = ''
  survey: Survey = {}
  private players = new Map<string, RealPlayer>()
  // Named by the host; the host themself until then.
  private surveyor: string | null = null
  private call: Call | null = null
  private meeting: Meeting | null = null
  private emergencyCooldown = 0
  private record: RoundRecord | null = null
  private outcome: Outcome | null = null
  private sabotage: Sabotage | null = null
  private repairs: Repairs = { boilerA: [], boilerB: [] }
  private sabotageCooldown = 0
  private pause: Pause | null = null
  private readonly powers = new RealPowers({
    phase: () => this.sharedPhase(),
    players: () => this.all(),
    random: () => this.random(),
    meeting: () => this.meeting,
    murder: (killerId, victim) => this.murder(killerId, victim),
    used: (id) => this.record?.power(id),
  })

  constructor(private readonly random: () => number = Math.random) {}

  static restore({ state }: RealSave, random: () => number = Math.random): RealWorld {
    const world = new RealWorld(random)
    const { settings, powers, ...saved } = decode<RealWorldState>(state, { classes: CLASSES })
    Object.assign(world, saved, { settings: { ...DEFAULT_REAL_SETTINGS, ...settings } })
    world.powers.load(powers)
    return world
  }

  save(): RealSave {
    const state: RealWorldState = {
      phase: this.phase,
      timer: this.timer,
      settings: this.settings,
      players: this.players,
      host: this.host,
      survey: this.survey,
      surveyor: this.surveyor,
      call: this.call,
      meeting: this.meeting,
      emergencyCooldown: this.emergencyCooldown,
      record: this.record,
      outcome: this.outcome,
      powers: this.powers.save(),
      sabotage: this.sabotage,
      repairs: this.repairs,
      sabotageCooldown: this.sabotageCooldown,
      pause: this.pause,
    }
    return { mode: REAL_LIFE, state: encode(state, { classes: CLASSES }) }
  }

  has(id: string): boolean {
    return this.players.has(id)
  }

  nameOf(id: string): string | undefined {
    return this.players.get(id)?.name
  }

  successor(): string | null {
    return this.settings.hostMigration ? successorOf(this.all(), this.host) : null
  }

  add(id: string, name: string, dress?: Dress): boolean {
    if (this.players.size >= MAX_REAL_PLAYERS) return false
    const kept = cleanName(name) || '?'
    const preferredColor = sanitizeColor(dress?.color)
    this.players.set(id, {
      id,
      name: kept,
      color: pickColor(this.all(), this.random, preferredColor),
      preferredColor,
      badge: null,
      outfit: wardrobeFor(kept, false, dress).historical,
      bot: false,
      connected: true,
      waiting: this.phase !== 'lobby',
      role: null,
      special: null,
      lover: null,
      power: { cooldown: 0, spent: false, uses: 0 },
      ejected: false,
      disruptions: 0,
      alive: true,
      announced: false,
      killCooldown: 0,
      emergencies: 0,
      working: null,
      scan: null,
      found: null,
      rings: false,
      armed: false,
      arrived: false,
      pending: null,
      tasks: [],
    })
    this.revision++
    return true
  }

  // A locked phone loses its connection, so an away player keeps their place until the host removes them.
  disconnect(id: string): void {
    const player = this.players.get(id)
    if (!player) return
    this.revision++
    if (player.waiting) return void this.players.delete(id)
    player.connected = false
  }

  reconnect(id: string): void {
    const player = this.players.get(id)
    if (!player) return
    player.connected = true
    this.revision++
  }

  holdPlacesBut(id: string): void {
    this.players.forEach((player) => {
      if (player.id !== id) player.connected = false
    })
  }

  // Only the host removes a player, and only one who is away.
  remove(id: string): void {
    const player = this.players.get(id)
    if (!player || player.connected || id === this.host) return
    this.players.delete(id)
    this.revision++
    this.record?.desert(id)
    this.checkVictory(true)
  }

  configure(changes: Partial<RealSettings>): void {
    if (this.phase !== 'lobby') return
    this.settings = sanitizeRealSettings(this.settings, changes)
    this.revision++
  }

  nameSurveyor(id: string): void {
    if (!this.players.has(id)) return
    this.surveyor = id
    this.revision++
  }

  start(): void {
    if (this.phase !== 'lobby' || this.blockers().length) return
    const players = this.all()
    this.assignRoles(players)
    const house = { templates: templatesOf(this.survey) }
    players.forEach((player) => {
      player.tasks = assignTasks(house, budgetOf(this.settings.taskCount), this.random)
      player.alive = true
      player.ejected = false
      player.announced = false
      player.working = null
      player.found = null
      player.rings = false
      player.armed = false
      player.emergencies = EMERGENCIES_PER_PLAYER
    })
    this.powers.begin(players)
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
        ...workOf(tasks),
      })),
    )
    this.enter('reveal', REVEAL_SECONDS)
  }

  backToLobby(): void {
    if (this.phase === 'lobby') return
    this.call = null
    this.meeting = null
    this.record = null
    this.outcome = null
    this.sabotage = null
    this.pause = null
    this.players.forEach((player) => {
      player.waiting = false
      player.found = null
      player.alive = true
      player.announced = false
      player.role = null
      player.tasks = []
      player.working = null
      player.special = null
      player.lover = null
    })
    this.enter('lobby')
  }

  // Whoever is in the round can freeze it at once: a doorbell or an injury does not wait.
  halt(by: string | null): void {
    if (this.pause || this.phase === 'lobby' || this.phase === 'ended') return
    this.pause = { by }
    this.revision++
    this.players.forEach((other) => (other.working = null))
  }

  // Only the host. Players may have gathered meanwhile, so they walk away again; the cooldowns go on where they stood.
  resume(): void {
    if (!this.pause) return
    this.pause = null
    this.revision++
    if (this.phase === 'playing' || this.phase === 'scatter') this.enter('scatter', this.settings.scatterSeconds)
  }

  act(id: string, action: RealAction): void {
    const player = this.players.get(id)
    if (!player) return
    this.revision++
    if (action.kind === 'rename') return void (player.name = cleanName(action.name) || player.name)
    if (action.kind === 'scan') return this.scan(player, action.text)
    if (action.kind === 'pause') return player.waiting ? undefined : this.halt(id)
    if (this.pause) return
    if (action.kind === 'completeTask') return this.completeTask(player, action.id)
    if (action.kind === 'closeTask') return void (player.working = null)
    if (action.kind === 'report') return this.report(player)
    if (action.kind === 'leaveBody') return void (player.found = null)
    if (action.kind === 'sabotage') return this.startSabotage(player, action.sabotage)
    if (action.kind === 'arm') return this.powers.toggle(player)
    if (action.kind === 'power') return this.powers.choose(player, action.target)
    if (action.kind === 'bet') return this.bet(player, action.target)
    if (action.kind === 'arrive') return void (player.arrived = this.phase === 'gathering')
    if (action.kind === 'skipDiscussion') return this.canVote(player) ? this.meeting?.skipDiscussion(player.id) : undefined
    if (action.kind === 'vote') return this.vote(player, action.target)
    if (action.kind === 'survey') return this.surveyStation(player, action.station, action.entry)
  }

  step(dt: number): void {
    this.answerScans(dt)
    if (this.pause) return
    if (this.phase === 'reveal') return this.countDown(dt, () => this.scatter())
    if (this.phase === 'scatter') return this.countDown(dt, () => this.enter('playing'))
    if (this.phase === 'gathering') return this.gather(dt)
    if (this.phase === 'playing' || this.phase === 'meeting') this.record?.tick(dt)
    if (this.phase === 'meeting') return this.deliberate(dt)
    if (this.phase === 'playing') this.cool(dt)
  }

  snapshotFor(selfId: string): RealSnapshot {
    const self = this.players.get(selfId)
    const snapshot = this.viewFor(selfId, self)
    return self ? snapshot : this.neutral(snapshot)
  }

  // For a device without a place, which people stand around: nothing about anyone's role, tasks or fate.
  private neutral(snapshot: RealSnapshot): RealSnapshot {
    const { roster, outcome } = snapshot
    return {
      ...snapshot,
      roster: roster.map((player) => ({ ...player, dead: false })),
      seconds: this.meeting ? this.meeting.viewFor('', false).seconds : snapshot.seconds,
      call: null,
      progress: 0,
      outcome: outcome && { ...outcome, summary: { ...outcome.summary, players: [] } },
    }
  }

  private viewFor(selfId: string, self: RealPlayer | undefined): RealSnapshot {
    return {
      mode: REAL_LIFE,
      phase: this.phase,
      selfId,
      host: this.host,
      successor: this.successor(),
      settings: this.settings,
      roster: this.all().map(({ id, name, color, connected, waiting, badge, alive, announced }) => ({
        id,
        name,
        color,
        connected,
        waiting,
        dead: !alive && announced,
        badge: badge ? badgeNumber(badge) : null,
      })),
      seconds: this.timer > 0 ? Math.ceil(this.timer) : null,
      own: self ? this.ownOf(self) : null,
      open: self ? this.openFor(self) : null,
      found: self?.found ?? null,
      call: this.call && this.callFor(this.call, self),
      meeting: this.meeting && self ? this.meetingFor(this.meeting, self) : null,
      progress: this.jammed() ? 0 : (this.progress() ?? 0),
      sabotage: this.sabotage && this.sabotageView(this.sabotage),
      outcome: this.outcome,
      surveyor: this.surveyorId(),
      survey: this.phase === 'lobby' ? this.survey : null,
      blockers: this.phase === 'lobby' ? this.blockers() : [],
      warnings: this.phase === 'lobby' ? surveyWarnings(this.survey, this.players.size) : [],
      mechanics: mechanicsOf(this.survey),
      meetingPoint: stationFor(this.survey, 'emergency')?.room ?? null,
      scan: self?.scan ?? null,
      pause: this.pause,
    }
  }

  private enter(phase: RealPhase, seconds = 0): void {
    this.phase = phase
    this.timer = seconds
    this.revision++
  }

  private countDown(dt: number, over: () => void): void {
    this.timer = Math.max(0, this.timer - dt)
    if (this.timer === 0) over()
  }

  // Everyone stands in the same place: they walk away before anything can happen.
  private scatter(): void {
    this.emergencyCooldown = EMERGENCY_COOLDOWN
    this.sabotageCooldown = OPENING_SABOTAGE_COOLDOWN
    this.players.forEach((player) => (player.killCooldown = Math.min(OPENING_KILL_COOLDOWN, this.settings.killCooldown)))
    this.enter('scatter', this.settings.scatterSeconds)
  }

  private cool(dt: number): void {
    this.powers.tick(dt)
    if (this.phase !== 'playing') return
    this.sabotageCooldown = Math.max(0, this.sabotageCooldown - dt)
    this.smoulder(dt)
    this.emergencyCooldown = Math.max(0, this.emergencyCooldown - dt)
    this.players.forEach((player) => (player.killCooldown = Math.max(0, player.killCooldown - dt)))
  }

  private assignRoles(players: RealPlayer[]): void {
    const impostors = drawImpostors(
      players.map(({ id }) => id),
      players.length >= TWO_IMPOSTOR_PLAYERS ? this.settings.impostors : 1,
      new Map(),
      this.random,
    )
    players.forEach((player) => (player.role = impostors.has(player.id) ? 'impostor' : 'crewmate'))
    const { specials, lovers } = drawRoles(
      players.map(({ id, role }) => ({ id, role: role!, forced: false })),
      this.settings.roles,
      this.settings.loversChance,
      this.random,
    )
    players.forEach((player) => {
      player.special = specials.get(player.id) ?? null
      player.lover = lovers?.includes(player.id) ? lovers.find((id) => id !== player.id)! : null
    })
  }

  private ownOf(player: RealPlayer): OwnView | null {
    const { id, role, special, lover, waiting, killCooldown, tasks } = player
    if (!role || waiting) return null
    const impostor = role === 'impostor'
    return {
      role,
      special,
      fate: this.fateOf(player),
      rings: player.rings,
      poison: this.powers.poisonOf(id),
      lover,
      partners: impostor ? this.all().flatMap((other) => (other.id !== id && other.role === role ? [other.id] : [])) : [],
      killCooldown: impostor ? Math.ceil(killCooldown) : null,
      sabotage: this.canSabotage(player) ? { ready: this.offered(), cooldown: Math.ceil(this.sabotageCooldown) } : null,
      jammed: this.jammed(),
      power: this.powers.viewOf(player),
      notes: this.powers.notebook(id),
      tasks: (this.jammed() ? [] : tasks).map((task) => {
        const station = stationOf(task) ?? null
        const room = station && this.survey[station]!.room
        return { id: task.id, kind: task.kind, step: task.step, steps: task.stations.length, station, room }
      }),
    }
  }

  private fateOf({ alive, announced }: RealPlayer): Fate {
    if (alive) return 'alive'
    return announced ? 'ghost' : 'fallen'
  }

  private openFor({ working, tasks }: RealPlayer): OpenTask | null {
    if (!working) return null
    if (this.phase === 'lobby') {
      const station = this.survey[working]
      return station?.use === 'task' ? { id: working, kind: station.task, step: 0, practice: true } : null
    }
    const task = tasks.find(({ id }) => id === working)
    return task ? { id: task.id, kind: task.kind, step: task.step, practice: false } : null
  }

  // An impostor's steps are only a cover: they never count.
  private progress(): number | null {
    return progressOf(this.all().flatMap(({ role, tasks }) => (role === 'crewmate' ? tasks : [])))
  }

  // A victim sits still until their death is announced, then works as a ghost.
  private canWork({ alive, announced, waiting }: RealPlayer): boolean {
    return this.phase === 'playing' && !waiting && (alive || announced)
  }

  private completeTask(player: RealPlayer, id: string): void {
    // Only the window that a scan opened can be completed.
    if (player.working !== id || !this.canWork(player)) return
    player.working = null
    const task = player.tasks.find((candidate) => candidate.id === id)!
    task.step++
    this.record?.stepDone(player.id, pointsOf(task))
    this.checkVictory()
  }

  private checkVictory(departed = false): void {
    if (this.phase === 'lobby' || this.phase === 'ended') return
    const found = verdict(this.all(), this.progress(), departed)
    if (found) this.end(found.winner, found.cause)
  }

  private end(winner: Winner, cause: VictoryCause, jester?: string): void {
    const winners = winnersOf(this.all(), winner, this.powers.achieved, jester)
    const { players, ...round } = this.record!.summarize(cause, this.progress() ?? 0, winner, winners)
    const titled = players.map((player) => ({ ...player, titles: player.titles.filter((title) => TITLES.includes(title)) }))
    this.outcome = { winner, summary: { ...round, players: titled } }
    this.call = null
    this.meeting = null
    this.sabotage = null
    this.pause = null
    this.players.forEach((player) => {
      player.announced = !player.alive
      player.working = null
      player.found = null
    })
    this.enter('ended')
  }

  private surveyorId(): string | null {
    if (this.surveyor && this.players.has(this.surveyor)) return this.surveyor
    return this.players.has(this.host) ? this.host : null
  }

  private surveyStation(player: RealPlayer, station: string, entry: unknown): void {
    if (this.phase !== 'lobby' || player.id !== this.surveyorId() || !stationCode(station)) return
    if (entry === null) {
      const { [station]: _, ...rest } = this.survey
      this.survey = rest
      return
    }
    const known = sanitizeStation(entry)
    if (known) this.survey = surveyed(this.survey, station, known)
  }

  private blockers(): StartBlocker[] {
    const short: StartBlocker[] = this.players.size < MIN_PLAYERS ? ['players'] : []
    const unbound: StartBlocker[] = this.all().some(({ badge }) => !badge) ? ['badges'] : []
    return [...short, ...unbound, ...surveyIssues(this.survey, this.settings.taskCount)]
  }

  private scan(player: RealPlayer, text: string): void {
    if (player.pending) return
    player.pending = { text, seconds: SCAN_ANSWER_SECONDS }
  }

  private resolveScan(player: RealPlayer, text: string): ScanAnswer {
    if (this.pause) return NOTHING
    const code = readCode(text)
    if (!code) return NOTHING
    if (code.family === 'station') return this.phase === 'lobby' ? this.tryStation(player, code) : this.scanStation(player, code.id)
    return this.phase === 'lobby' ? this.bind(player, code) : this.meet(player, code.id)
  }

  private tryStation(player: RealPlayer, code: Code): ScanAnswer {
    if (this.survey[code.id]?.use !== 'task') return { kind: 'code', code }
    player.working = code.id
    return { kind: 'opened' }
  }

  private scanStation(player: RealPlayer, station: string): ScanAnswer {
    const use = this.survey[station]?.use
    if (use === 'emergency') return this.ring(player)
    if (use === 'boilerA' || use === 'boilerB') return this.repairBoiler(player, use)
    if (use === 'communications') return this.repairCommunications(player)
    return this.openTask(player, station)
  }

  // The communications hide the tasks, which can still be done.
  private jammed(): boolean {
    return this.sabotage?.kind === 'communications'
  }

  // A dead impostor goes on, once their death is known.
  private canSabotage(player: RealPlayer): boolean {
    return player.role === 'impostor' && this.canWork(player)
  }

  private offered(): RealSabotage[] {
    if (this.sabotage || this.sabotageCooldown > 0) return []
    return this.allowed()
  }

  private allowed(): RealSabotage[] {
    const { boiler, communications } = mechanicsOf(this.survey)
    return [
      ...(boiler ? (['boiler'] as const) : []),
      ...(communications && this.settings.communicationsSabotage ? (['communications'] as const) : []),
    ]
  }

  private startSabotage(player: RealPlayer, kind: RealSabotage): void {
    if (!this.canSabotage(player) || !this.offered().includes(kind)) return
    this.sabotage = new Sabotage(kind, this.settings.boilerSeconds)
    this.repairs = { boilerA: [], boilerB: [] }
    this.record?.sabotage(player.id)
  }

  private repair(): void {
    this.sabotage = null
    this.sabotageCooldown = SABOTAGE_COOLDOWN
    this.revision++
  }

  // The boiler heats up until two players, or a firefighter alone, have scanned its codes.
  private smoulder(dt: number): void {
    const { boilerA, boilerB } = this.repairs
    const firefighter = this.all().find(({ id, special }) => special === 'firefighter' && boilerA.includes(id) && boilerB.includes(id))
    if (this.sabotage?.kind === 'boiler' && firefighter) {
      this.record?.power(firefighter.id)
      return this.repair()
    }
    const change = this.sabotage?.step(dt, [boilerA, boilerB])
    if (change === 'repaired') this.repair()
    if (change === 'exploded') this.end('impostor', 'boiler')
  }

  private repairBoiler(player: RealPlayer, code: keyof Repairs): ScanAnswer {
    if (this.phase !== 'playing' || this.sabotage?.kind !== 'boiler' || !player.alive || player.waiting) return NOTHING
    if (!this.repairs[code].includes(player.id)) this.repairs[code].push(player.id)
    return { kind: 'repairing' }
  }

  private repairCommunications(player: RealPlayer): ScanAnswer {
    if (this.phase !== 'playing' || !this.jammed() || !player.alive || player.waiting) return NOTHING
    this.repair()
    return { kind: 'repaired' }
  }

  private sabotageView({ kind, seconds }: Sabotage): SabotageView {
    if (kind !== 'boiler') return { kind: 'communications', seconds, codes: [this.codeOf('communications', false)] }
    const codes = (['boilerA', 'boilerB'] as const).map((use) => this.codeOf(use, this.repairs[use].length > 0))
    return { kind, seconds, codes }
  }

  private codeOf(use: RepairCode['use'], scanned: boolean): RepairCode {
    return { use, room: stationFor(this.survey, use)?.room ?? '', scanned }
  }

  private ring(player: RealPlayer): ScanAnswer {
    const locked = this.phase !== 'playing' || this.emergencyCooldown > 0 || this.sabotage?.kind === 'boiler'
    if (locked || !player.alive || player.waiting || !player.emergencies) return NOTHING
    player.emergencies--
    this.callMeeting(player, null)
    return { kind: 'rang' }
  }

  private openTask(player: RealPlayer, station: string): ScanAnswer {
    const task = this.canWork(player) && player.tasks.find((candidate) => stationOf(candidate) === station)
    if (!task) return NOTHING
    player.working = task.id
    return { kind: 'opened' }
  }

  // The badge on someone's back: whatever goes wrong, the answer must not tell why.
  private meet(player: RealPlayer, badge: string): ScanAnswer {
    player.found = null
    if (this.phase !== 'playing' || !player.alive || player.waiting) return NOTHING
    const target = this.all().find((other) => other.badge === badge)
    if (!target || target === player || target.waiting) return NOTHING
    const { armed } = player
    player.armed = false
    if (target.alive && armed) return this.powers.aim(player, target) ? { kind: 'used' } : NOTHING
    if (target.alive) return this.attack(player, target)
    if (target.announced) return NOTHING
    player.found = target.id
    return { kind: 'body' }
  }

  private attack(killer: RealPlayer, victim: RealPlayer): ScanAnswer {
    if (killer.role !== 'impostor' || victim.role === 'impostor' || killer.killCooldown > 0) return NOTHING
    if (this.powers.isPoisoned(victim.id)) return NOTHING
    killer.killCooldown = this.settings.killCooldown
    if (this.powers.foiled(victim)) return NOTHING
    if (killer.special === 'poisoner') {
      this.powers.poison(killer, victim, this.settings.poisonSeconds)
      return { kind: 'poisoned' }
    }
    this.murder(killer.id, victim)
    // The killer touches their shoulder: a sound would point at them.
    victim.rings = false
    return { kind: 'killed' }
  }

  private murder(killerId: string, victim: RealPlayer): void {
    slay(this.graveyard(), killerId, victim)
    this.checkVictory()
  }

  // The phase as the rules shared with the 3D game know it.
  private sharedPhase(): Phase {
    if (this.phase === 'lobby' || this.phase === 'playing' || this.phase === 'ended') return this.phase
    return 'meeting'
  }

  private graveyard(): Graveyard<RealPlayer> {
    return {
      phase: this.sharedPhase(),
      players: this.players,
      record: this.record,
      fallen: (victim) => {
        victim.armed = false
        victim.rings = true
        victim.working = null
        victim.found = null
      },
    }
  }

  private report(player: RealPlayer): void {
    const body = player.found && this.players.get(player.found)
    player.found = null
    if (this.phase !== 'playing' || !player.alive || !body || body.announced) return
    this.callMeeting(player, body.id)
  }

  private callMeeting(caller: RealPlayer, body: string | null): void {
    this.call = { caller: caller.id, body }
    this.players.forEach((player) => {
      player.announced = !player.alive
      player.working = null
      player.found = null
      player.armed = false
      player.arrived = false
    })
    if (this.sabotage?.kind === 'boiler') this.repair()
    this.powers.meetingCalled()
    this.record?.callMeeting(caller.id, !!body)
    this.enter('gathering', GATHERING_SECONDS)
  }

  // Those whose word ends the gathering: an away phone must not hold everyone back.
  private expected(): RealPlayer[] {
    return this.all().filter(({ alive, connected, waiting }) => alive && connected && !waiting)
  }

  private callFor(call: Call, self?: RealPlayer): MeetingCall {
    const expected = this.expected()
    return {
      ...call,
      arrived: expected.filter(({ arrived }) => arrived).length,
      expected: expected.length,
      here: self?.arrived ?? false,
    }
  }

  private gather(dt: number): void {
    const expected = this.expected()
    if (expected.length && expected.every(({ arrived }) => arrived)) this.timer = 0
    this.countDown(dt, () => {
      this.meeting = new Meeting(this.call!.caller, this.call!.body, this.settings)
      this.enter('meeting')
    })
  }

  private canVote({ alive, waiting }: RealPlayer): boolean {
    return this.phase === 'meeting' && alive && !waiting
  }

  private vote(player: RealPlayer, target: string | null): void {
    const named = target === null ? null : this.players.get(target)
    if (!this.canVote(player) || named === undefined || (named && (!named.alive || named.waiting))) return
    this.meeting?.vote(player.id, target)
  }

  private bet(gambler: RealPlayer, target: string | null): void {
    if (gambler.special !== 'gambler' || !this.canVote(gambler)) return
    if (target !== null && !this.players.get(target)?.alive) return
    this.meeting?.bet(gambler.id, target)
  }

  private meetingFor(meeting: Meeting, { id, alive, special }: RealPlayer): RealMeetingView {
    const { chat: _chat, remarksAbout: _remarksAbout, said: _said, ...view } = meeting.viewFor(id, !alive, special === 'archivist')
    return view
  }

  private deliberate(dt: number): void {
    const meeting = this.meeting!
    const { stage } = meeting
    const over = meeting.step(
      dt,
      this.all().filter(({ waiting }) => !waiting),
      (id) => this.players.get(id)?.role ?? null,
      (id) => this.players.get(id)?.special ?? null,
      (id) => this.players.has(id),
    )
    if (meeting.stage !== stage) this.revision++
    if (!over) return
    this.record?.votes(meeting.result?.votes ?? {}, (id) => this.players.get(id)?.role ?? null)
    this.powers.evaluate(meeting, meeting.result?.ejected ?? null)
    this.record?.adjourn()
    const ejected = this.players.get(meeting.result?.ejected ?? '')
    if (ejected) this.eject(ejected)
    if (ejected?.special === 'jester') return this.end('jester', 'jester', ejected.id)
    this.checkVictory()
    if (this.phase === 'meeting') this.adjourn()
  }

  private eject(ejected: RealPlayer): void {
    ejected.alive = false
    ejected.ejected = true
    ejected.announced = true
    this.record?.eject(ejected.id)
    heartbreak(this.graveyard(), ejected)
    const lover = this.players.get(ejected.lover ?? '')
    if (lover) lover.rings = true
  }

  private adjourn(): void {
    this.powers.adjourned()
    this.call = null
    this.meeting = null
    this.scatter()
  }

  private bind(player: RealPlayer, { id, number }: Extract<Code, { family: 'badge' }>): ScanAnswer {
    const taken = this.all().some((other) => other !== player && other.badge === id)
    if (!taken) player.badge = id
    return { kind: 'badge', number, taken }
  }

  private answerScans(dt: number): void {
    this.players.forEach((player) => {
      if (!player.pending) return
      player.pending.seconds -= dt
      if (player.pending.seconds > 0) return
      player.scan = { id: (player.scan?.id ?? 0) + 1, answer: this.resolveScan(player, player.pending.text) }
      player.pending = null
    })
  }

  private all(): RealPlayer[] {
    return [...this.players.values()]
  }
}
