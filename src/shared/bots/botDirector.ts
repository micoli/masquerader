import { towards, type Bot } from './bot'
import { BOT_REPAIR_SECONDS, BOT_SABOTAGE_PER_SECOND, TASK_RANGE } from '../core/config'
import { spawn } from '../building/map'
import type { Meeting } from '../rules/meeting'
import { distance, type Player } from '../core/player'
import type { Sabotage } from '../rules/sabotage'
import { stationOf } from '../rules/tasks'
import type { Action, Actions, Point, Remark } from '../core/types'
import { linkedTo, vents } from '../rules/vents'
import type { BotDifficulty } from '../core/settings'
import { PROFILES, type Profile } from './difficulty'
import { spotOf } from './trail'

const CHASE_RANGE = 2
const FLEE_VENT_RANGE = 8
const HIDE_SECONDS = 1.5
const SUSPICION_RANGE = 5
const RANDOM_VOTE_CHANCE = 0.6

export interface Scene {
  players: () => Player[]
  sabotage: () => Sabotage | null
  actionsFor: (player: Player) => Actions
  act: (id: string, action: Action) => void
  advance: (player: Player, taskId: string) => void
  watches: (viewer: Player, target: Point) => boolean
  random: () => number
  difficulty: () => BotDifficulty
}

type Thinker = Player & { brain: Bot }

export class BotDirector {
  private clock = 0

  constructor(private readonly scene: Scene) {}

  tick(dt: number): void {
    this.clock += dt
  }

  steer(bot: Thinker, dt: number): Point {
    const prey = this.preyOf(bot)
    // Close to the prey, the bot walks straight at it instead of following the grid.
    if (prey && distance(bot, prey) < CHASE_RANGE) return towards(bot, prey, dt)
    return bot.brain.steer(bot, dt, prey ?? this.goalOf(bot))
  }

  act(bot: Thinker, dt: number): void {
    this.observe(bot)
    if (bot.vent) return this.lurk(bot, dt)
    if (this.scene.sabotage() && bot.alive && bot.role === 'crewmate') this.mend(bot, dt)
    else this.labour(bot, dt)
    if (bot.role === 'impostor') return this.prowl(bot, dt)
    const actions = this.scene.actionsFor(bot)
    if (actions.report) return this.scene.act(bot.id, { kind: 'report' })
    if (actions.emergency && this.hasProof(bot)) this.scene.act(bot.id, { kind: 'emergency' })
  }

  // Only the crew testifies: an impostor never gives an accomplice away.
  witness(actor: Player, reason: Remark, ...spots: Point[]): void {
    this.thinkers()
      .filter((p) => p !== actor && p.alive && p.role === 'crewmate')
      .filter((p) => spots.every((spot) => this.scene.watches(p, spot)))
      .forEach((p) => p.brain.accuse(actor.id, reason))
  }

  // Suspects whoever was last seen closest to the body.
  recall(body: (Point & { id: string }) | undefined): void {
    this.thinkers().forEach((bot) => {
      bot.brain.attend()
      if (!body || !bot.alive || bot.role !== 'crewmate') return
      const [closest] = [...bot.brain.sightings]
        .filter(([id, seen]) => id !== body.id && this.clock - seen.time <= this.profile().memorySeconds)
        .filter(([, seen]) => distance(seen, body) <= SUSPICION_RANGE)
        .sort(([, a], [, b]) => distance(a, body) - distance(b, body))
      if (closest) bot.brain.accuse(closest[0], 'nearBody')
    })
  }

  deliberate(meeting: Meeting, dt: number): void {
    this.thinkers()
      .filter((bot) => bot.alive && !bot.waiting)
      .forEach((bot) => {
        const own = this.living(bot.brain.suspect) ? bot.brain.suspect : null
        if (bot.brain.wantsToSpeak(dt)) {
          meeting.say({ from: bot.id, remark: own ? bot.brain.reason : 'noIdea', about: own }, false)
        }
        if (meeting.stage !== 'voting' || meeting.hasVoted(bot.id) || !bot.brain.wantsToVote(dt)) return
        meeting.vote(bot.id, bot.role === 'impostor' ? this.frame(meeting) : (own ?? this.heard(meeting, bot)))
      })
  }

  // Conflicting accusations cancel each other out: someone must be lying.
  private heard(meeting: Meeting, bot: Player): string | null {
    const accused = new Set(meeting.accusations())
    if (accused.size !== 1) return null
    const [id] = accused
    return id !== bot.id && this.living(id) ? id : null
  }

  private frame(meeting: Meeting): string | null {
    const crew = this.scene.players().filter((p) => p.alive && !p.waiting && p.role === 'crewmate')
    const accused = meeting.accusations().find((id) => crew.some((p) => p.id === id))
    if (accused) return accused
    if (this.scene.random() >= RANDOM_VOTE_CHANCE) return null
    return crew[Math.floor(this.scene.random() * crew.length)]?.id ?? null
  }

  private profile(): Profile {
    return PROFILES[this.scene.difficulty()]
  }

  private thinkers(): Thinker[] {
    return this.scene.players().filter((p): p is Thinker => !!p.brain)
  }

  private living(id: string | null): boolean {
    return this.scene.players().some((p) => p.id === id && p.alive)
  }

  private observe(bot: Thinker): void {
    if (!bot.alive) return
    this.note(bot, bot)
    this.scene
      .players()
      .filter((p) => p !== bot && p.alive && !p.waiting && !p.vent && this.scene.watches(bot, p))
      .forEach((p) => {
        bot.brain.sightings.set(p.id, { x: p.x, y: p.y, time: this.clock })
        this.note(bot, p)
      })
  }

  private note(bot: Thinker, seen: Player): void {
    const spot = spotOf(seen)
    if (spot) bot.brain.trail.note(seen.id, spot, this.clock)
  }

  private hasProof(bot: Thinker): boolean {
    const { reason, suspect } = bot.brain
    return (reason === 'sawKill' || reason === 'sawVent') && this.living(suspect)
  }

  private goalOf(bot: Thinker): Point | null {
    if (bot.brain.fleeing) return this.escapeRoute(bot) ?? null
    const crew = bot.alive && bot.role === 'crewmate'
    if (crew && this.hasProof(bot) && bot.emergencies > 0) return spawn()
    const sabotage = this.scene.sabotage()
    if (sabotage && crew) {
      // Bots split between the stations of a sabotage.
      const mates = this.thinkers().filter((p) => p.alive && p.role === 'crewmate')
      return sabotage.stations[mates.indexOf(bot) % sabotage.stations.length]
    }
    const task = bot.tasks.find(stationOf)
    return task ? stationOf(task)! : null
  }

  // The nearest crewmate in sight that no other crewmate is watching.
  private preyOf(bot: Thinker): Player | undefined {
    if (bot.role !== 'impostor' || !bot.alive || bot.killCooldown > 0 || bot.brain.fleeing) return undefined
    return this.scene
      .players()
      .filter((p) => p.role === 'crewmate' && p.alive && !p.waiting && this.scene.watches(bot, p))
      .filter((p) => !this.isWatched(bot, p))
      .sort((a, b) => distance(bot, a) - distance(bot, b))[0]
  }

  private isWatched(actor: Player, victim?: Player): boolean {
    return this.scene
      .players()
      .some((p) => p !== victim && p.alive && !p.waiting && p.role === 'crewmate' && this.scene.watches(p, actor))
  }

  private escapeRoute(bot: Thinker) {
    return vents().filter((vent) => distance(bot, vent) <= FLEE_VENT_RANGE).sort(
      (a, b) => distance(bot, a) - distance(bot, b),
    )[0]
  }

  private prowl(bot: Thinker, dt: number): void {
    const actions = this.scene.actionsFor(bot)
    if (actions.sabotage && this.scene.random() < BOT_SABOTAGE_PER_SECOND * dt) {
      this.scene.act(bot.id, { kind: 'sabotage', target: this.scene.random() < 0.5 ? 'lights' : 'boiler' })
    }
    if (bot.brain.fleeing) return this.slipAway(bot, actions)
    if (!actions.kill) return
    const victim = this.scene.players().find((p) => p.id === actions.kill)!
    if (this.isWatched(bot, victim)) return
    this.scene.act(bot.id, { kind: 'kill' })
    bot.brain.fleeing = !!this.escapeRoute(bot)
  }

  private slipAway(bot: Thinker, actions: Actions): void {
    const vent = this.escapeRoute(bot)
    if (!vent) return void (bot.brain.fleeing = false)
    if (!actions.vent || distance(bot, vent) > TASK_RANGE) return
    bot.brain.fleeing = false
    if (this.isWatched(bot)) return
    bot.brain.ventSeconds = 0
    bot.brain.crawled = false
    this.scene.act(bot.id, { kind: 'vent' })
  }

  private lurk(bot: Thinker, dt: number): void {
    bot.brain.ventSeconds += dt
    if (bot.brain.ventSeconds < HIDE_SECONDS) return
    bot.brain.ventSeconds = 0
    if (!bot.brain.crawled) {
      const exits = linkedTo(bot.vent!)
      bot.brain.crawled = true
      return this.scene.act(bot.id, { kind: 'crawl', to: exits[Math.floor(this.scene.random() * exits.length)].id })
    }
    if (!this.isWatched(bot)) this.scene.act(bot.id, { kind: 'vent' })
  }

  private mend(bot: Thinker, dt: number): void {
    if (this.scene.actionsFor(bot).repair && bot.brain.work(dt, BOT_REPAIR_SECONDS)) {
      this.scene.act(bot.id, { kind: 'repair' })
    }
  }

  // Impostor bots go through the same motions, which never count.
  private labour(bot: Thinker, dt: number): void {
    const task = bot.tasks.find(stationOf)
    if (!task || distance(bot, stationOf(task)!) > TASK_RANGE || !bot.brain.work(dt)) return
    this.scene.advance(bot, task.id)
  }
}
