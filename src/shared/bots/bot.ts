import { BOT_TASK_SECONDS, PLAYER_SPEED, TASK_RANGE } from '../core/config'
import { isBlocked } from '../building/decor'
import { rooms } from '../building/map'
import { findPath } from '../space/path'
import type { Point, Remark } from '../core/types'
import { Trail } from './trail'

const REACHED = 0.05
const REPLAN_DISTANCE = 1.5
const MAX_PAUSE_SECONDS = 3
const MAX_REACTION_SECONDS = 8

const still = { x: 0, y: 0 }

export interface Sighting extends Point {
  time: number
}

// Slows down on arrival: a full step could overshoot the destination for ever.
export const towards = (from: Point, to: Point, dt: number): Point => {
  const length = Math.max(Math.hypot(to.x - from.x, to.y - from.y), PLAYER_SPEED * dt)
  return { x: (to.x - from.x) / length, y: (to.y - from.y) / length }
}

export class Bot {
  suspect: string | null = null
  reason: Remark = 'noIdea'
  fleeing = false
  ventSeconds = 0
  crawled = false
  readonly sightings = new Map<string, Sighting>()
  readonly trail = new Trail()
  private path: Point[] = []
  private pause = 0
  private speakIn = 0
  private voteIn = 0
  private worked = 0
  private goal: Point | null = null

  constructor(private readonly random: () => number) {}

  reset(): void {
    this.path = []
    this.pause = 0
    this.worked = 0
    this.goal = null
    this.fleeing = false
    this.ventSeconds = 0
    this.crawled = false
  }

  forget(): void {
    this.suspect = null
    this.reason = 'noIdea'
    this.sightings.clear()
    this.trail.clear()
  }

  // What was actually witnessed outweighs a presence near a body.
  accuse(suspect: string, reason: Remark): void {
    if (this.reason === 'sawKill' || (this.reason === 'sawVent' && reason === 'nearBody')) return
    this.suspect = suspect
    this.reason = reason
  }

  attend(): void {
    this.speakIn = 1 + this.random() * MAX_REACTION_SECONDS
    this.voteIn = 2 + this.random() * MAX_REACTION_SECONDS
  }

  wantsToSpeak(dt: number): boolean {
    if (this.speakIn <= 0) return false
    this.speakIn -= dt
    return this.speakIn <= 0
  }

  wantsToVote(dt: number): boolean {
    this.voteIn -= dt
    return this.voteIn <= 0
  }

  // Returns true once the bot has stayed long enough at its task.
  work(dt: number, seconds = BOT_TASK_SECONDS): boolean {
    this.worked += dt
    if (this.worked < seconds) return false
    this.worked = 0
    return true
  }

  // Heads to the goal if there is one, otherwise wanders from room to room.
  steer(position: Point, dt: number, goal: Point | null = null): Point {
    this.aim(goal)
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
    if (!this.path.length) this.path = findPath(position, goal ?? this.pickRoom())
    const [next] = this.path
    return next ? towards(position, next, dt) : still
  }

  // A goal drifting a little, such as a walking player, keeps the current path.
  private aim(goal: Point | null): void {
    const unchanged = goal
      ? this.goal && Math.hypot(goal.x - this.goal.x, goal.y - this.goal.y) <= REPLAN_DISTANCE
      : !this.goal
    if (unchanged) return
    this.goal = goal && { x: goal.x, y: goal.y }
    this.path = []
    this.pause = 0
    this.worked = 0
  }

  // A free spot in a random room: furniture may stand on the room's centre.
  private pickRoom(): Point {
    const all = Object.values(rooms())
    const { x, y, width, height } = all[Math.floor(this.random() * all.length)]
    for (;;) {
      const spot = { x: x + 0.5 + Math.floor(this.random() * width), y: y + 0.5 + Math.floor(this.random() * height) }
      if (!isBlocked(spot.x, spot.y)) return spot
    }
  }
}
