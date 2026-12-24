import { centerOf } from '../building/furnish'
import { BOT_REPAIR_SECONDS, BOT_SABOTAGE_PER_SECOND, TASK_RANGE, TERROR_WAKING } from '../core/config'
import { distance, type Player } from '../core/player'
import type { Actions, Point, Remark } from '../core/types'
import { LURKER_SIGHT } from '../monsters/aliens'
import { isCurable, stageOf } from '../monsters/infection'
import type { Monster } from '../monsters/monsters'
import type { Meeting } from '../rules/meeting'
import { isAccusation } from '../rules/meeting'
import { stationOf } from '../rules/tasks'
import { linkedTo } from '../rules/vents'
import { findPath } from '../space/path'
import { towards } from './bot'
import { BotEyes, SUSPICION_RANGE } from './botEyes'
import { BotMeeting } from './botMeeting'
import { BotPowers } from './botPowers'
import type { Scene, Thinker } from './botScene'
import { spotOf } from './trail'

const CHASE_RANGE = 2
const ALIEN_ALARM_RANGE = 4
const FLEE_MONSTER_RANGE = 3
const SAFE_MONSTER_RANGE = 7
const FLEE_PASSING_RANGE = 2.5
const REFUGE_CHECK_SECONDS = 0.5
const ERRAND_WATCH_RANGE = 14
const FLEE_VENT_RANGE = 8
const HIDE_SECONDS = 1.5
const WANDER_MIN_SECONDS = 5
const WANDER_EXTRA_SECONDS = 10
const WANDER_MAX_ROOMS = 3
const WANDER_REVISIT_SECONDS = 30
const WANDER_NEAR_TASK = 12
const STRIKE_MIN_SECONDS = 2
const STRIKE_EXTRA_SECONDS = 4
const WARY_SECONDS = 4
const STALK_DISTANCE = 4
const COVER_MIN_SECONDS = 10
const COVER_EXTRA_SECONDS = 10
const CROWD_SECONDS = 20

const isAlien = ({ kind }: Monster) => kind === 'lurker' || kind === 'melter'

export interface DirectorState {
  clock: number
  calledAt: number
  body: (Point & { id: string }) | undefined
}

export class BotDirector {
  private readonly eyes: BotEyes
  private readonly powers: BotPowers
  private readonly meeting: BotMeeting

  constructor(private readonly scene: Scene) {
    this.eyes = new BotEyes(scene)
    this.powers = new BotPowers(scene, {
      crew: () => this.eyes.crew(),
      watched: (actor, victim) => this.eyes.isWatched(actor, victim),
      closestTo: (bot, spot, among) => this.eyes.closestTo(bot, spot, among),
    })
    this.meeting = new BotMeeting(scene, this.eyes, this.powers)
  }

  save(): DirectorState {
    return { clock: this.eyes.clock, calledAt: this.meeting.calledAt, body: this.meeting.body }
  }

  load(state: DirectorState): void {
    this.eyes.clock = state.clock
    this.meeting.calledAt = state.calledAt
    this.meeting.body = state.body
  }

  // Suspects whoever was last seen closest to the body.
  recall(body: (Point & { id: string }) | undefined): void {
    this.meeting.recall(body)
  }

  deliberate(meeting: Meeting, dt: number): void {
    this.meeting.deliberate(meeting, dt)
  }

  adjourn(): void {
    this.meeting.adjourn()
  }

  tick(dt: number): void {
    this.eyes.clock += dt
  }

  steer(bot: Thinker, dt: number): Point {
    const prey = this.preyOf(bot)
    // Close to the prey, a bot that does not stalk walks straight at it instead of following the grid.
    if (prey && !this.eyes.profile().stalks && distance(bot, prey) < CHASE_RANGE) return towards(bot, prey, dt)
    // A stalking bot keeps its distance until it is time to strike.
    if (prey && !this.mayStrike(bot) && distance(bot, prey) <= STALK_DISTANCE) return { x: 0, y: 0 }
    return bot.brain.steer(this.eyes.building, bot, dt, prey ?? this.goalOf(bot), this.scene.shut())
  }

  act(bot: Thinker, dt: number): void {
    this.observe(bot)
    bot.working = null
    if (bot.vent) return this.lurk(bot, dt)
    if (this.scene.sabotage() && bot.alive && bot.role === 'crewmate') this.mend(bot, dt)
    else this.labour(bot, dt)
    this.powers.use(bot, dt)
    if (this.scene.actionsFor(bot).seal && this.wantsSign(bot)) this.scene.act(bot.id, { kind: 'seal' })
    this.resist(bot)
    if (bot.role === 'impostor') return this.scene.directed?.() ? undefined : this.prowl(bot, dt)
    const actions = this.scene.actionsFor(bot)
    if (actions.report) return this.scene.act(bot.id, { kind: 'report' })
    if (actions.emergency && !this.scene.directed?.() && this.hasProof(bot)) this.scene.act(bot.id, { kind: 'emergency' })
  }

  // Only the crew testifies: an impostor never gives an accomplice away.
  witness(actor: Player, reason: Remark, ...spots: Point[]): void {
    this.eyes
      .thinkers()
      .filter((p) => p !== actor && p.alive && p.role === 'crewmate')
      .filter((p) => spots.every((spot) => this.scene.watches(p, spot)))
      .forEach((p) => p.brain.suspicion.witness(actor.id, reason))
  }

  // Frees a cocooned player within reach, and fires a beacon when an alien comes close.
  private resist(bot: Thinker): void {
    if (!bot.alive) return
    const freeing = !!this.scene.actionsFor(bot).free
    if (freeing !== bot.freeing) this.scene.act(bot.id, { kind: 'free', on: freeing })
    const near = this.scene.monsters?.().some((alien) => isAlien(alien) && distance(alien, bot) <= ALIEN_ALARM_RANGE)
    if (near && this.scene.actionsFor(bot).pulse) this.scene.act(bot.id, { kind: 'pulse' })
  }

  // Standing still is what hides from a lurker; a cocooned crewmate in sight is worth the risk.
  private alienGoal(bot: Thinker): Point | null {
    if (!bot.alive || bot.vent) return null
    const captive = this.scene.players().find((p) => p !== bot && p.cocooned && this.scene.watches(bot, p))
    if (captive) return captive
    const lurker = this.scene.monsters?.().find((alien) => alien.kind === 'lurker' && !alien.duct && distance(alien, bot) <= LURKER_SIGHT)
    return lurker && this.scene.watches(bot, lurker) ? { x: bot.x, y: bot.y } : null
  }

  private observe(bot: Thinker): void {
    if (!bot.alive) return
    this.note(bot, bot)
    this.scene
      .players()
      .filter((p) => p !== bot && p.alive && !p.waiting && !p.vent && this.scene.watches(bot, p))
      .forEach((p) => {
        bot.brain.sightings.set(p.id, { x: p.x, y: p.y, time: this.eyes.clock })
        if (this.scene.performing(p)) bot.brain.suspicion.exonerate(p.id)
        if (stageOf(p.infected) === 2) bot.brain.suspicion.witness(p.id, 'looksSick')
        this.note(bot, p)
      })
    // A mimic is taken for the player it copies.
    this.scene
      .mimics?.()
      .filter((mimic) => this.scene.watches(bot, mimic))
      .forEach((mimic) => {
        const copied = this.scene.players().find((p) => p.id === mimic.as)
        if (!copied || copied === bot) return
        bot.brain.sightings.set(copied.id, { x: mimic.x, y: mimic.y, time: this.eyes.clock })
        this.note(bot, { ...copied, x: mimic.x, y: mimic.y })
      })
  }

  private note(bot: Thinker, seen: Player): void {
    const spot = spotOf(this.eyes.building, seen)
    if (spot) bot.brain.trail.note(seen.id, spot, this.eyes.clock, this.eyes.profile().logSeconds)
  }

  private hasProof(bot: Thinker): boolean {
    const [[, clue] = []] = bot.brain.suspicion.found((id) => this.eyes.living(id))
    return !!clue && isAccusation(clue.remark)
  }

  private goalOf(bot: Thinker): Point | null {
    if (bot.brain.fleeing) return this.escapeRoute(bot) ?? null
    const peril = this.perilGoal(bot) ?? this.alienGoal(bot)
    if (peril) return peril
    return this.clearOfProwlers(bot, this.errandOf(bot))
  }

  // A bot waits for a prowler to leave rather than walk past it to its errand, only to flee again.
  private clearOfProwlers(bot: Thinker, goal: Point | null): Point | null {
    const { brain } = bot
    if (!goal || !bot.alive) return goal
    const prowlers = (this.scene.monsters?.() ?? []).filter(
      (monster) => monster.kind === 'prowler' && distance(monster, bot) <= ERRAND_WATCH_RANGE,
    )
    if (!prowlers.length) {
      brain.errandBlocked = false
      return goal
    }
    if (this.eyes.clock >= brain.errandCheckAt) {
      brain.errandCheckAt = this.eyes.clock + REFUGE_CHECK_SECONDS
      brain.errandBlocked = !prowlers.every((prowler) => this.avoids(bot, goal, prowler, FLEE_MONSTER_RANGE + 1.5))
    }
    return brain.errandBlocked ? { x: bot.x, y: bot.y } : goal
  }

  private errandOf(bot: Thinker): Point | null {
    const cover = this.coverGoal(bot)
    if (cover) return cover
    const crew = bot.alive && bot.role === 'crewmate'
    if (crew && this.hasProof(bot) && bot.emergencies > 0) return this.eyes.building.spawn
    const sabotage = this.scene.sabotage()
    if (sabotage && crew) {
      // Bots split between the stations of a sabotage.
      const stations = this.eyes.building.sabotage[sabotage.kind]
      const mates = this.eyes.thinkers().filter((p) => p.alive && p.role === 'crewmate')
      return stations[mates.indexOf(bot) % stations.length]
    }
    if (bot.alive) {
      const stroll = this.strollGoal(bot)
      if (stroll) return stroll
    }
    const spoiled = this.scene.corroded?.() ?? []
    const usable = bot.tasks.flatMap((t) => stationOf(t) ?? []).find((station) => !spoiled.some((spot) => distance(spot, station) === 0))
    return usable ?? null
  }

  // Away from a prowler close by, or to an elder sign when sick or when the Terror runs high.
  private wantsSign(bot: Thinker): boolean {
    return !!this.signGoal(bot)
  }

  private perilGoal(bot: Thinker): Point | null {
    if (!bot.alive || bot.vent) return null
    const { brain } = bot
    const range = brain.refuge ? SAFE_MONSTER_RANGE : FLEE_MONSTER_RANGE
    const threat = this.scene.monsters?.().find((monster) => monster.kind === 'prowler' && distance(monster, bot) <= range)
    if (!threat || (brain.refuge && distance(bot, brain.refuge) <= TASK_RANGE)) {
      brain.refuge = null
      return threat ? this.farFrom(bot, threat) : this.signGoal(bot)
    }
    if (brain.refuge && this.eyes.clock < brain.refugeCheckAt) return brain.refuge
    brain.refugeCheckAt = this.eyes.clock + REFUGE_CHECK_SECONDS
    const stillAway = brain.refuge && this.avoids(bot, brain.refuge, threat)
    brain.refuge = stillAway ? brain.refuge : this.farFrom(bot, threat)
    return brain.refuge
  }

  private farFrom(bot: Thinker, threat: Point): Point {
    const all = Object.values(this.eyes.building.rooms).map(centerOf)
    const score = (center: Point) => distance(center, threat) - 0.3 * distance(bot, center)
    const byScore = (centers: Point[]) => centers.sort((a, b) => score(b) - score(a))
    // Rooms on the far side of the prowler are no refuge, nor are those whose way leads past it.
    const away = all.filter((center) => distance(center, threat) > distance(bot, threat) + 3)
    const open = byScore(away).find((center) => this.avoids(bot, center, threat))
    if (open) return open
    return byScore(all).find((center) => this.avoids(bot, center, threat)) ?? byScore(away.length ? away : all)[0]!
  }

  private avoids(bot: Thinker, goal: Point, threat: Point, passing = FLEE_PASSING_RANGE): boolean {
    const way = findPath(this.eyes.building, bot, goal, this.scene.shut())
    const clearance = Math.min(passing, distance(bot, threat) - 0.5)
    return way.length > 0 && way.every((step) => distance(step, threat) > clearance)
  }

  private signGoal(bot: Thinker): Point | null {
    const signs = this.scene.readySigns?.() ?? []
    const terror = this.scene.terror?.() ?? null
    if (!signs.length || terror === null) return null
    const sick = stageOf(bot.infected) === 2 && isCurable(bot)
    const crew = bot.role === 'crewmate'
    if (!sick && !(crew && terror >= TERROR_WAKING)) return null
    const nearest = [...signs].sort((a, b) => distance(a, bot) - distance(b, bot))[0]!
    if (sick) return nearest
    // Each sign calls its closest crewmate only.
    const closest = this.eyes
      .thinkers()
      .filter((p) => p.alive && p.role === 'crewmate' && stageOf(p.infected) < 3)
      .sort((a, b) => distance(a, nearest) - distance(b, nearest))[0]
    return closest === bot ? nearest : null
  }

  // Shows the bot to crewmates far from the body it left, until its kill is ready again.
  private coverGoal(bot: Thinker): Point | null {
    const { brain } = bot
    if (!brain.coverUntil) return null
    if (!bot.alive || this.eyes.clock >= brain.coverUntil || bot.killCooldown <= 0) {
      brain.coverUntil = 0
      brain.coverGoal = null
      return null
    }
    brain.coverGoal ??= this.crowdedRoom(bot)
    return brain.coverGoal
  }

  // The room where the most crewmates were seen lately, out of reach of the body.
  private crowdedRoom(bot: Thinker): Point | null {
    const { trail, killedAt } = bot.brain
    const since = this.eyes.clock - CROWD_SECONDS
    const crowd = (name: string) =>
      this.eyes.crew().filter((p) => trail.during(p.id, since, this.eyes.clock).some(({ spot }) => 'room' in spot && spot.room === name))
        .length
    const far = (name: string) => {
      return !killedAt || distance(centerOf(this.eyes.building.rooms[name]!), killedAt) > SUSPICION_RANGE
    }
    const names = Object.keys(this.eyes.building.rooms).filter(far)
    const most = Math.max(0, ...names.map(crowd))
    if (!most) return null
    return bot.brain.pointIn(this.eyes.building, this.eyes.pick(names.filter((name) => crowd(name) === most))!)
  }

  // A few rooms to look at for a while, once a task is done.
  private strollGoal(bot: Thinker): Point | null {
    const { brain } = bot
    if (!brain.wander) {
      if (!brain.wanderDue) return null
      brain.wanderDue = false
      const count = 1 + Math.floor(this.scene.random() * WANDER_MAX_ROOMS)
      const until = this.eyes.clock + WANDER_MIN_SECONDS + this.scene.random() * WANDER_EXTRA_SECONDS
      brain.wander = { goal: this.roomToWander(bot), rooms: count, until }
      return brain.wander.goal
    }
    const walk = brain.wander
    const arrived = distance(bot, walk.goal) <= TASK_RANGE / 2
    if (this.eyes.clock >= walk.until || (arrived && walk.rooms <= 1)) {
      brain.wander = null
      return null
    }
    if (!arrived) return walk.goal
    walk.rooms--
    walk.goal = this.roomToWander(bot)
    return walk.goal
  }

  private roomToWander(bot: Thinker): Point {
    const { brain } = bot
    const style = this.eyes.profile().wander
    const here = spotOf(this.eyes.building, bot)
    const names = Object.keys(this.eyes.building.rooms).filter((name) => !(here && 'room' in here && here.room === name))
    if (style === 'random') return brain.pointIn(this.eyes.building, this.eyes.pick(names)!)
    let options = names
    if (style === 'discreet') {
      const left = new Set(
        brain.trail
          .of(bot.id)
          .filter((visit) => this.eyes.clock - visit.to <= WANDER_REVISIT_SECONDS && 'room' in visit.spot)
          .map((visit) => ('room' in visit.spot ? visit.spot.room : '')),
      )
      const task = bot.tasks.find(stationOf)
      const station = task && stationOf(task)
      const near = names.filter(
        (name) => !left.has(name) && (!station || distance(centerOf(this.eyes.building.rooms[name]!), station) <= WANDER_NEAR_TASK),
      )
      if (near.length) options = near
    }
    const age = (name: string) => brain.trail.lastSeenIn(name, bot.id)
    const oldest = Math.min(...options.map(age))
    return brain.pointIn(this.eyes.building, this.eyes.pick(options.filter((name) => age(name) === oldest))!)
  }

  // The nearest crewmate in sight that no other crewmate is watching.
  private preyOf(bot: Thinker): Player | undefined {
    if (bot.role !== 'impostor' || !bot.alive || bot.killCooldown > 0 || bot.brain.fleeing) return undefined
    const stalks = this.eyes.profile().stalks
    return this.scene
      .players()
      .filter((p) => p.role === 'crewmate' && p.alive && !p.waiting && this.scene.watches(bot, p))
      .filter((p) => !this.eyes.isWatched(bot, p))
      .filter((p) => !stalks || this.isAlone(p, bot))
      .sort((a, b) => distance(bot, a) - distance(bot, b))[0]
  }

  // A stalking bot waits a few seconds once its kill is ready, and longer after a crewmate saw it.
  private mayStrike(bot: Thinker): boolean {
    const profile = this.eyes.profile()
    if (!profile.stalks) return true
    const { brain } = bot
    if (bot.killCooldown > 0) {
      brain.strikeAt = null
      return false
    }
    brain.strikeAt ??= this.eyes.clock + STRIKE_MIN_SECONDS + this.scene.random() * STRIKE_EXTRA_SECONDS
    if (profile.wary && this.eyes.clock - brain.seenAt < WARY_SECONDS) return false
    return this.eyes.clock >= brain.strikeAt
  }

  private isAlone(victim: Player, killer: Player): boolean {
    return !this.eyes.crew().some((p) => p !== victim && p !== killer && distance(p, victim) <= SUSPICION_RANGE)
  }

  private escapeRoute(bot: Thinker) {
    return this.eyes.building.vents
      .filter((vent) => distance(bot, vent) <= FLEE_VENT_RANGE)
      .sort((a, b) => distance(bot, a) - distance(bot, b))[0]
  }

  private prowl(bot: Thinker, dt: number): void {
    const actions = this.scene.actionsFor(bot)
    if (this.eyes.isWatched(bot, this.preyOf(bot))) bot.brain.seenAt = this.eyes.clock
    this.disrupt(bot, actions, dt)
    if (bot.brain.fleeing) return this.slipAway(bot, actions)
    if (!actions.kill || !this.mayStrike(bot)) return
    const victim = this.scene.players().find((p) => p.id === actions.kill)!
    if (this.eyes.isWatched(bot, victim)) return
    this.scene.act(bot.id, { kind: 'kill' })
    if (this.eyes.profile().covers) {
      bot.brain.killedAt = { x: victim.x, y: victim.y }
      bot.brain.coverUntil = this.eyes.clock + COVER_MIN_SECONDS + this.scene.random() * COVER_EXTRA_SECONDS
      bot.brain.coverGoal = null
    }
    if (this.scene.random() < this.eyes.profile().selfReportChance && this.scene.actionsFor(bot).report) {
      return this.scene.act(bot.id, { kind: 'report' })
    }
    bot.brain.fleeing = !!this.escapeRoute(bot)
  }

  private disrupt(bot: Thinker, actions: Actions, dt: number): void {
    const kinds = actions.sabotage ? this.scene.sabotages() : []
    const options = [...kinds, ...(actions.doors ? (['doors'] as const) : [])]
    if (!options.length || this.scene.random() >= BOT_SABOTAGE_PER_SECOND * dt) return
    const target = this.eyes.pick(options)!
    if (target !== 'doors') return this.scene.act(bot.id, { kind: 'sabotage', target })
    const victim = this.eyes.pick(this.eyes.crew())
    const spot = victim && spotOf(this.eyes.building, victim)
    if (spot && 'room' in spot) this.scene.act(bot.id, { kind: 'closeDoors', room: spot.room })
  }

  private slipAway(bot: Thinker, actions: Actions): void {
    const vent = this.escapeRoute(bot)
    if (!vent) return void (bot.brain.fleeing = false)
    if (!actions.vent || distance(bot, vent) > TASK_RANGE) return
    bot.brain.fleeing = false
    if (this.eyes.isWatched(bot)) return
    bot.brain.ventSeconds = 0
    bot.brain.crawled = false
    this.scene.act(bot.id, { kind: 'vent' })
  }

  private lurk(bot: Thinker, dt: number): void {
    bot.brain.ventSeconds += dt
    if (bot.brain.ventSeconds < HIDE_SECONDS) return
    bot.brain.ventSeconds = 0
    if (!bot.brain.crawled) {
      const exits = linkedTo(this.eyes.building.vents, bot.vent!)
      bot.brain.crawled = true
      return this.scene.act(bot.id, { kind: 'crawl', to: exits[Math.floor(this.scene.random() * exits.length)].id })
    }
    if (!this.eyes.isWatched(bot)) this.scene.act(bot.id, { kind: 'vent' })
  }

  private mend(bot: Thinker, dt: number): void {
    if (this.scene.actionsFor(bot).repair && bot.brain.work(dt, BOT_REPAIR_SECONDS)) {
      this.scene.act(bot.id, { kind: 'repair' })
    }
  }

  // Impostor bots go through the same motions, which never count.
  private labour(bot: Thinker, dt: number): void {
    const task = bot.tasks.find(stationOf)
    if (!task || distance(bot, stationOf(task)!) > TASK_RANGE) return
    bot.working = task.id
    if (!bot.brain.work(dt)) return
    bot.brain.wanderDue = true
    this.scene.advance(bot, task.id)
  }
}
