import type { Building } from '../building/building'
import { isShut, NOTHING_SHUT } from '../building/doors'
import { cellIn, cellsOf, middleOf } from '../building/geometry'
import { BOT_TASK_SECONDS, PLAYER_SPEED, TASK_RANGE } from '../core/config'
import type { Point } from '../core/types'
import { collides } from '../space/movement'
import { findPath } from '../space/path'
import { Suspicion } from './suspicion'
import { Trail } from './trail'

const REACHED = 0.05
const REPLAN_DISTANCE = 1.5
const MAX_PAUSE_SECONDS = 3
const MAX_REMARKS = 3
const MIN_PAUSE_BETWEEN_REMARKS = 2
const MAX_PAUSE_BETWEEN_REMARKS = 5
const RECHECK_SECONDS = 1
const BLOCKED_SECONDS = 0.5

const still = { x: 0, y: 0 }

export interface Sighting extends Point {
  time: number
}

// Slows down on arrival: a full step could overshoot the destination for ever.
export const towards = (from: Point, to: Point, dt: number): Point => {
  const length = Math.max(Math.hypot(to.x - from.x, to.y - from.y), PLAYER_SPEED * dt)
  return { x: (to.x - from.x) / length, y: (to.y - from.y) / length }
}

const SPOT_ATTEMPTS = 50

export class Bot {
  readonly suspicion = new Suspicion()
  // How many remarks of the current meeting the bot already took in.
  heard = 0
  fleeing = false
  // The room a bot runs to from a prowler, kept until it is safe so that it does not turn back mid-flight.
  refuge: Point | null = null
  refugeCheckAt = 0
  errandCheckAt = 0
  errandBlocked = false
  ventSeconds = 0
  crawled = false
  // The player the bot scented, with the trail it followed, and how much of its notebook it has weighed.
  scented: string | null = null
  scentTrail: Point[] = []
  notesRead = 0
  warnings = 0
  // A stroll through a few rooms, started when a task is done.
  wander: { goal: Point; rooms: number; until: number } | null = null
  wanderDue = false
  // When an impostor bot with its kill ready may strike, and when a crewmate last saw it.
  strikeAt: number | null = null
  seenAt = -Infinity
  // After a kill: where the victim fell, how long the bot covers itself, and the room it picked to do so.
  killedAt: Point | null = null
  coverUntil = 0
  coverGoal: Point | null = null
  readonly sightings = new Map<string, Sighting>()
  readonly trail = new Trail()
  private path: Point[] = []
  private pause = 0
  private speakIn = 0
  private voteIn = 0
  private spoken = 0
  private worked = 0
  private goal: Point | null = null

  constructor(private readonly random: () => number) {}

  reset(): void {
    this.path = []
    this.pause = 0
    this.worked = 0
    this.goal = null
    this.wander = null
    this.wanderDue = false
    this.strikeAt = null
    this.seenAt = -Infinity
    this.killedAt = null
    this.coverUntil = 0
    this.coverGoal = null
    this.fleeing = false
    this.refuge = null
    this.refugeCheckAt = 0
    this.errandCheckAt = 0
    this.errandBlocked = false
    this.ventSeconds = 0
    this.crawled = false
  }

  forget(): void {
    this.scented = null
    this.scentTrail = []
    this.notesRead = 0
    this.warnings = 0
    this.suspicion.clear()
    this.trail.clear()
    this.adjourn(false)
  }

  adjourn(keepsContradictions: boolean): void {
    this.suspicion.adjourn(keepsContradictions)
    this.sightings.clear()
    this.heard = 0
  }

  attend(reactionSeconds: number): void {
    this.speakIn = 1 + this.random() * reactionSeconds
    this.voteIn = 2 + this.random() * reactionSeconds
    this.spoken = 0
  }

  wantsToSpeak(dt: number): boolean {
    if (this.spoken >= MAX_REMARKS) return false
    this.speakIn -= dt
    return this.speakIn <= 0
  }

  spoke(): void {
    this.spoken++
    this.speakIn = MIN_PAUSE_BETWEEN_REMARKS + this.random() * (MAX_PAUSE_BETWEEN_REMARKS - MIN_PAUSE_BETWEEN_REMARKS)
  }

  // Nothing to add yet: another remark may call for an answer.
  hold(): void {
    this.speakIn = RECHECK_SECONDS
  }

  // A bot first has its say, then votes.
  wantsToVote(dt: number): boolean {
    this.voteIn -= dt
    return this.voteIn <= 0 && this.spoken > 0
  }

  // Returns true once the bot has stayed long enough at its task.
  work(dt: number, seconds = BOT_TASK_SECONDS): boolean {
    this.worked += dt
    if (this.worked < seconds) return false
    this.worked = 0
    return true
  }

  // Heads to the goal if there is one, otherwise wanders from room to room.
  steer(building: Building, position: Point, dt: number, goal: Point | null = null, shut = NOTHING_SHUT): Point {
    this.aim(goal)
    // A door shut across the path: look for another way, or wait for it to open.
    if (this.path.some(({ x, y }) => isShut(building, shut, x, y))) this.path = []
    if (goal && Math.hypot(goal.x - position.x, goal.y - position.y) < TASK_RANGE / 2) return still
    if (this.pause > 0) {
      this.pause -= dt
      return still
    }
    while (this.path.length && Math.hypot(this.path[0].x - position.x, this.path[0].y - position.y) < REACHED) {
      this.path.shift()
      if (!this.path.length && !goal) this.pause = this.random() * MAX_PAUSE_SECONDS
    }
    if (this.pause > 0) return still
    if (!this.path.length) this.path = findPath(building, position, goal ?? this.pickRoom(building), shut)
    if (!this.path.length) this.pause = BLOCKED_SECONDS
    const [next] = this.path
    return next ? towards(position, next, dt) : still
  }

  // A goal drifting a little, such as a walking player, keeps the current path.
  private aim(goal: Point | null): void {
    const unchanged = goal ? this.goal && Math.hypot(goal.x - this.goal.x, goal.y - this.goal.y) <= REPLAN_DISTANCE : !this.goal
    if (unchanged) return
    this.goal = goal && { x: goal.x, y: goal.y }
    this.path = []
    this.pause = 0
    this.worked = 0
  }

  // A free spot in a random room: furniture may stand on the room's centre.
  private pickRoom(building: Building): Point {
    const names = Object.keys(building.rooms)
    return this.pointIn(building, names[Math.floor(this.random() * names.length)])
  }

  pointIn(building: Building, room: string): Point {
    const area = building.rooms[room]!
    const { x, y, width, height } = area
    for (let attempt = 0; attempt < SPOT_ATTEMPTS; attempt++) {
      const spot = { x: x + 0.5 + Math.floor(this.random() * width), y: y + 0.5 + Math.floor(this.random() * height) }
      if (cellIn(area, Math.floor(spot.x), Math.floor(spot.y)) && !collides(building, spot.x, spot.y)) return spot
    }
    const free = cellsOf(area)
      .map((cell) => ({ x: cell.x + 0.5, y: cell.y + 0.5 }))
      .filter((spot) => !collides(building, spot.x, spot.y))
    return free[Math.floor(this.random() * free.length)] ?? middleOf(area)
  }
}
