import { decode, encode } from '../core/codec'
import { MIN_PLAYERS } from '../core/config'
import { type Dress, sanitizeColor } from '../core/outfit'
import { cleanName, pickColor, wardrobeFor } from '../core/worldIdentity'
import { successorOf } from '../rules/succession'
import { readCode, stationCode } from './codes'
import { MAX_REAL_PLAYERS, SCAN_ANSWER_SECONDS } from './limits'
import type { RealPlayer } from './realPlayer'
import { DEFAULT_REAL_SETTINGS, type RealSettings, sanitizeRealSettings } from './settings'
import { mechanicsOf, type Survey, sanitizeStation, surveyed, surveyIssues, surveyWarnings } from './survey'
import { REAL_LIFE, type RealAction, type RealPhase, type RealSave, type RealSnapshot, type ScanAnswer, type StartBlocker } from './types'

const CLASSES = {}

const NOTHING: ScanAnswer = { kind: 'nothing' }

interface RealWorldState {
  phase: RealPhase
  settings: RealSettings
  players: Map<string, RealPlayer>
  host: string
  survey: Survey
  surveyor: string | null
}

// The game of a real house: no position, no sight and no bot, only what the players tell their phones.
export class RealWorld {
  phase: RealPhase = 'lobby'
  settings: RealSettings = DEFAULT_REAL_SETTINGS
  // Bumped by whatever a successor must not miss.
  revision = 0
  host = ''
  survey: Survey = {}
  private players = new Map<string, RealPlayer>()
  // Named by the host; the host themself until then.
  private surveyor: string | null = null

  constructor(private readonly random: () => number = Math.random) {}

  static restore({ state }: RealSave, random: () => number = Math.random): RealWorld {
    const world = new RealWorld(random)
    const { settings, ...saved } = decode<RealWorldState>(state, { classes: CLASSES })
    Object.assign(world, saved, { settings: { ...DEFAULT_REAL_SETTINGS, ...settings } })
    return world
  }

  save(): RealSave {
    const state: RealWorldState = {
      phase: this.phase,
      settings: this.settings,
      players: this.players,
      host: this.host,
      survey: this.survey,
      surveyor: this.surveyor,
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
      pending: null,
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
    this.phase = 'playing'
    this.revision++
  }

  backToLobby(): void {
    if (this.phase === 'lobby') return
    this.phase = 'lobby'
    this.players.forEach((player) => (player.waiting = false))
    this.revision++
  }

  act(id: string, action: RealAction): void {
    const player = this.players.get(id)
    if (!player) return
    this.revision++
    if (action.kind === 'rename') return void (player.name = cleanName(action.name) || player.name)
    if (action.kind === 'scan') return this.scan(player, action.text)
    if (action.kind === 'survey') return this.surveyStation(player, action.station, action.entry)
  }

  step(dt: number): void {
    this.answerScans(dt)
  }

  snapshotFor(selfId: string): RealSnapshot {
    const self = this.players.get(selfId)
    return {
      mode: REAL_LIFE,
      phase: this.phase,
      selfId,
      host: this.host,
      successor: this.successor(),
      settings: this.settings,
      roster: this.all().map(({ id, name, color, connected, waiting }) => ({ id, name, color, connected, waiting })),
      surveyor: this.surveyorId(),
      survey: this.phase === 'lobby' ? this.survey : null,
      blockers: this.phase === 'lobby' ? this.blockers() : [],
      warnings: this.phase === 'lobby' ? surveyWarnings(this.survey, this.players.size) : [],
      mechanics: mechanicsOf(this.survey),
      scan: self?.scan ?? null,
    }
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
    return [...short, ...surveyIssues(this.survey, this.settings.taskCount)]
  }

  private scan(player: RealPlayer, text: string): void {
    if (player.pending) return
    player.pending = { answer: this.resolveScan(player, text), seconds: SCAN_ANSWER_SECONDS }
  }

  private resolveScan(_player: RealPlayer, text: string): ScanAnswer {
    const code = readCode(text)
    if (!code || this.phase !== 'lobby') return NOTHING
    return { kind: 'code', code }
  }

  private answerScans(dt: number): void {
    this.players.forEach((player) => {
      if (!player.pending) return
      player.pending.seconds -= dt
      if (player.pending.seconds > 0) return
      player.scan = { id: (player.scan?.id ?? 0) + 1, answer: player.pending.answer }
      player.pending = null
    })
  }

  private all(): RealPlayer[] {
    return [...this.players.values()]
  }
}
