import type { Building } from '../building/building'
import type { Shut } from '../building/doors'
import { nearSpot, nextTo, sameSpot, spots } from '../building/locate'
import { BOT_REPAIR_SECONDS, BOT_SABOTAGE_PER_SECOND, TASK_RANGE } from '../core/config'
import { distance, type Player } from '../core/player'
import type { BotDifficulty } from '../core/settings'
import type { Action, Actions, Note, Point, Remark, RemarkEntry, SabotageKind, Spot } from '../core/types'
import { isAccusation, type Meeting, type Said } from '../rules/meeting'
import type { Sabotage } from '../rules/sabotage'
import { stationOf } from '../rules/tasks'
import { linkedTo } from '../rules/vents'
import { type Bot, towards } from './bot'
import { BotPowers } from './botPowers'
import { type PowerReach, PROFILES, type Profile } from './difficulty'
import { HEARSAY, PROOF } from './suspicion'
import { spotOf } from './trail'

// Players move fast: only a sighting at the very call of the meeting can belie an alibi.
const ALIBI_SECONDS = 1
const CONFIRMED = 2
const CHASE_RANGE = 2
const FLEE_VENT_RANGE = 8
const HIDE_SECONDS = 1.5
const SUSPICION_RANGE = 5
const RANDOM_VOTE_CHANCE = 0.6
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

export interface Scene {
  building: () => Building
  players: () => Player[]
  sabotage: () => Sabotage | null
  sabotages: () => SabotageKind[]
  shut: () => Shut
  actionsFor: (player: Player) => Actions
  act: (id: string, action: Action) => void
  advance: (player: Player, taskId: string) => void
  watches: (viewer: Player, target: Point) => boolean
  performing: (player: Player) => boolean
  random: () => number
  // A directed round: impostor bots wait for orders instead of striking.
  directed?: () => boolean
  difficulty: () => BotDifficulty
  notebook: (id: string) => Note[]
  trail: (id: string) => Point[]
  reach: () => PowerReach
}

type Thinker = Player & { brain: Bot }

export interface DirectorState {
  clock: number
  calledAt: number
  body: (Point & { id: string }) | undefined
}

export class BotDirector {
  private clock = 0
  private calledAt = 0
  private body: (Point & { id: string }) | undefined

  private readonly powers: BotPowers

  private get building(): Building {
    return this.scene.building()
  }

  constructor(private readonly scene: Scene) {
    this.powers = new BotPowers(scene, {
      crew: () => this.crew(),
      watched: (actor, victim) => this.isWatched(actor, victim),
      closestTo: (bot, spot, among) => this.closestTo(bot, spot, among),
    })
  }

  save(): DirectorState {
    return { clock: this.clock, calledAt: this.calledAt, body: this.body }
  }

  load(state: DirectorState): void {
    this.clock = state.clock
    this.calledAt = state.calledAt
    this.body = state.body
  }

  tick(dt: number): void {
    this.clock += dt
  }

  steer(bot: Thinker, dt: number): Point {
    const prey = this.preyOf(bot)
    // Close to the prey, a bot that does not stalk walks straight at it instead of following the grid.
    if (prey && !this.profile().stalks && distance(bot, prey) < CHASE_RANGE) return towards(bot, prey, dt)
    // A stalking bot keeps its distance until it is time to strike.
    if (prey && !this.mayStrike(bot) && distance(bot, prey) <= STALK_DISTANCE) return { x: 0, y: 0 }
    return bot.brain.steer(this.building, bot, dt, prey ?? this.goalOf(bot), this.scene.shut())
  }

  act(bot: Thinker, dt: number): void {
    this.observe(bot)
    bot.working = null
    if (bot.vent) return this.lurk(bot, dt)
    if (this.scene.sabotage() && bot.alive && bot.role === 'crewmate') this.mend(bot, dt)
    else this.labour(bot, dt)
    this.powers.use(bot, dt)
    if (bot.role === 'impostor') return this.scene.directed?.() ? undefined : this.prowl(bot, dt)
    const actions = this.scene.actionsFor(bot)
    if (actions.report) return this.scene.act(bot.id, { kind: 'report' })
    if (actions.emergency && !this.scene.directed?.() && this.hasProof(bot)) this.scene.act(bot.id, { kind: 'emergency' })
  }

  // Only the crew testifies: an impostor never gives an accomplice away.
  witness(actor: Player, reason: Remark, ...spots: Point[]): void {
    this.thinkers()
      .filter((p) => p !== actor && p.alive && p.role === 'crewmate')
      .filter((p) => spots.every((spot) => this.scene.watches(p, spot)))
      .forEach((p) => p.brain.suspicion.witness(actor.id, reason))
  }

  // Suspects whoever was last seen closest to the body.
  recall(body: (Point & { id: string }) | undefined): void {
    this.calledAt = this.clock
    this.body = body
    this.thinkers().forEach((bot) => {
      bot.brain.attend(this.profile().reactionSeconds)
      if (!body || !bot.alive || bot.role !== 'crewmate') return
      const [closest] = [...bot.brain.sightings]
        .filter(([id, seen]) => id !== body.id && this.clock - seen.time <= this.profile().memorySeconds)
        .filter(([, seen]) => distance(seen, body) <= SUSPICION_RANGE)
        .sort(([, a], [, b]) => distance(a, body) - distance(b, body))
      if (closest) bot.brain.suspicion.witness(closest[0], 'nearBody')
    })
    this.thinkers().forEach((bot) => this.powers.read(bot, body))
  }

  deliberate(meeting: Meeting, dt: number): void {
    this.thinkers()
      .filter((bot) => bot.alive && !bot.waiting)
      .forEach((bot) => {
        if (bot.role === 'crewmate') this.listen(bot, meeting)
        if (bot.brain.wantsToSpeak(dt)) this.speak(bot, meeting)
        if (bot.special === 'falseWitness') this.powers.forge(bot, meeting, () => this.frame(bot, meeting))
        if (meeting.stage !== 'voting' || meeting.hasVoted(bot.id) || !bot.brain.wantsToVote(dt)) return
        const companion = meeting.remarksSince(0).find((said) => said.from === bot.id && said.remark === 'alibi')?.about
        const [, clue] = bot.brain.suspicion.found((id) => id === companion)[0] ?? []
        const covered = (id: string) => id === companion && !(clue && (isAccusation(clue.remark) || clue.remark === 'contradiction'))
        const others = (id: string) => id !== bot.id && this.living(id) && !covered(id)
        const choice =
          bot.role === 'impostor' ? this.frame(bot, meeting) : bot.brain.suspicion.prime(others, this.profile().weighsCredibility)
        this.powers.bet(bot, choice)
        meeting.vote(bot.id, choice)
      })
  }

  private speak(bot: Thinker, meeting: Meeting): void {
    const mine = meeting.remarksSince(0).filter((said) => said.from === bot.id)
    const next = bot.role === 'impostor' ? this.feign(bot, meeting, mine) : this.testify(bot, meeting, mine)
    if (!next) return bot.brain.hold()
    this.scene.act(bot.id, { kind: 'remark', ...next })
    bot.brain.spoke()
  }

  // A crewmate gives its proof first, then its alibi, then whatever else it found.
  private testify(bot: Thinker, meeting: Meeting, mine: readonly Said[]): RemarkEntry | null {
    const accused = mine.some((said) => isAccusation(said.remark))
    const companion = mine.find((said) => said.remark === 'alibi')?.about
    const fresh = bot.brain.suspicion
      .found((id) => id !== bot.id && this.living(id))
      .filter(([id, clue]) => id !== companion || isAccusation(clue.remark) || clue.remark === 'contradiction')
      .filter(([id, clue]) => !mine.some((said) => said.remark === clue.remark && said.about === id))
      .filter(([, clue]) => !(accused && isAccusation(clue.remark)))
      .map(([about, { remark, spot }]): RemarkEntry => (spot ? { remark, about, spot } : { remark, about }))
    const proof = fresh.find((entry) => isAccusation(entry.remark))
    if (proof) return proof
    if (!mine.some((said) => said.remark === 'alibi')) return this.alibiOf(bot, meeting) ?? fresh[0] ?? { remark: 'noIdea', about: null }
    return this.retort(bot, meeting, mine) ?? fresh[0] ?? null
  }

  // Whoever claims to have caught the bot in the act is suspected back.
  private retort(bot: Thinker, meeting: Meeting, mine: readonly Said[]): RemarkEntry | null {
    const accuser = meeting
      .remarksSince(0)
      .find(
        ({ from, remark, about, dead }) =>
          about === bot.id && (isAccusation(remark) || remark === 'contradiction') && !dead && this.living(from),
      )?.from
    if (!accuser || bot.brain.suspicion.trusts(accuser) || mine.some((said) => said.remark === 'suspect' && said.about === accuser))
      return null
    return { remark: 'suspect', about: accuser }
  }

  // An impostor covers itself with an alibi, then turns suspicion against a crewmate.
  private feign(bot: Thinker, meeting: Meeting, mine: readonly Said[]): RemarkEntry | null {
    if (!mine.some((said) => said.remark === 'alibi')) return this.cover(bot, meeting)
    const retort = this.retort(bot, meeting, mine)
    if (retort && this.crew().some((p) => p.id === retort.about)) return retort
    if (mine.some((said) => said.remark !== 'alibi' && said.about)) return null
    return this.scene.random() < this.profile().slanderChance ? this.slander(bot, meeting) : null
  }

  // The truth when someone could belie it, otherwise a room where the impostor saw nobody.
  private cover(bot: Thinker, meeting: Meeting): RemarkEntry {
    const { trail } = bot.brain
    const profile = this.profile()
    const partner = this.scene.players().find((p) => p !== bot && p.alive && p.role === 'impostor')
    const echoed = meeting.remarksSince(0).find((said) => said.remark === 'alibi' && said.from === partner?.id && said.about === bot.id)
    if (echoed?.spot) return { remark: 'alibi', about: echoed.from, spot: echoed.spot }
    const truth = trail.of(bot.id).at(-1)?.spot
    const since = this.calledAt - ALIBI_SECONDS
    const seers = this.crew().filter((p) => trail.during(p.id, since, this.calledAt).length)
    if (profile.liesCarefully && truth && seers.length) {
      const witness = seers.find((p) => trail.during(p.id, since, this.calledAt).some((visit) => sameSpot(visit.spot, truth)))
      return { remark: 'alibi', about: witness?.id ?? null, spot: truth }
    }
    const watched = this.crew().flatMap((p) => trail.during(p.id, since, this.calledAt).map((visit) => visit.spot))
    const scene = this.body && spotOf(this.building, this.body)
    const rooms = spots(this.building).filter((spot) => 'room' in spot)
    const safe = profile.liesCarefully
      ? rooms.filter((spot) => !watched.some((seen) => nearSpot(seen, spot)) && !(scene && nearSpot(scene, spot)))
      : rooms
    const spot = this.pick(safe) ?? truth ?? rooms[0]!
    return { remark: 'alibi', about: profile.vouchesForPartner && partner ? partner.id : null, spot }
  }

  // Piles on a crewmate already suspected, or names one seen near the body.
  private slander(bot: Thinker, meeting: Meeting): RemarkEntry | null {
    const crew = this.crew()
    const said = meeting.remarksSince(0).filter((s) => s.from !== bot.id && !s.dead && s.remark !== 'alibi')
    const mentions = (id: string) => said.filter((s) => s.about === id).length
    const [suspected] = [...crew].filter((p) => mentions(p.id)).sort((a, b) => mentions(b.id) - mentions(a.id))
    const seen = this.body && this.closestTo(bot, this.body, crew)
    const target = suspected?.id ?? seen ?? this.pick(crew)?.id
    if (!target) return null
    const vouched = meeting.remarksSince(0).some((s) => s.remark === 'alibi' && (s.about === target || (s.from === target && s.about)))
    if (this.profile().framesBoldly && !vouched && !meeting.accusations().length) return { remark: 'sawKill', about: target }
    return { remark: target === seen ? 'nearBody' : 'suspect', about: target }
  }

  private closestTo(bot: Thinker, spot: Point, among: Player[]): string | undefined {
    return [...bot.brain.sightings]
      .filter(([id, seen]) => among.some((p) => p.id === id) && this.clock - seen.time <= this.profile().memorySeconds)
      .filter(([, seen]) => distance(seen, spot) <= SUSPICION_RANGE)
      .sort(([, a], [, b]) => distance(a, spot) - distance(b, spot))[0]?.[0]
  }

  private crew(): Player[] {
    return this.scene.players().filter((p) => p.alive && !p.waiting && p.role === 'crewmate')
  }

  private pick<T>(list: T[]): T | undefined {
    return list[Math.floor(this.scene.random() * list.length)]
  }

  // Where the bot was just before the meeting, preferably with whoever already named it as a companion.
  private alibiOf(bot: Thinker, meeting: Meeting): RemarkEntry | null {
    const { trail } = bot.brain
    const last = trail.of(bot.id).at(-1)
    if (!last) return null
    const since = Math.max(last.from, this.calledAt - ALIBI_SECONDS)
    const together = (id: string) =>
      id !== bot.id && this.living(id) && trail.during(id, since, last.to).some((visit) => sameSpot(visit.spot, last.spot))
    const vouched = meeting.remarksSince(0).find((said) => said.remark === 'alibi' && said.about === bot.id && together(said.from))?.from
    const companion = vouched ?? this.scene.players().find((p) => together(p.id))?.id ?? null
    return { remark: 'alibi', about: companion, spot: last.spot }
  }

  adjourn(): void {
    this.thinkers().forEach((bot) => bot.brain.adjourn(this.profile().keepsContradictions))
  }

  private listen(bot: Thinker, meeting: Meeting): void {
    const said = meeting.remarksSince(bot.brain.heard)
    bot.brain.heard += said.length
    said.filter(({ from, dead }) => from !== bot.id && !dead).forEach((remark) => this.weigh(bot, meeting, remark))
  }

  private weigh(bot: Thinker, meeting: Meeting, { from, remark, about, spot }: Said): void {
    const { suspicion } = bot.brain
    const profile = this.profile()
    // A crewmate knows that whoever claims to have caught it in the act is lying.
    if (about === bot.id && isAccusation(remark)) return void (profile.checksAlibis && suspicion.know(from, PROOF.sawVent!))
    if (remark === 'alibi' && spot) {
      // Two players naming each other at the same place cover each other.
      const echo = (said: Said) => said.remark === 'alibi' && said.from === about && said.about === from && sameSpot(said.spot!, spot)
      if (about && meeting.remarksSince(0).some(echo)) {
        if (about !== bot.id) suspicion.hear(from, about, -CONFIRMED)
        suspicion.hear(about, from, -CONFIRMED)
      }
      if (profile.checksAlibis) this.check(bot, from, spot, about)
      return
    }
    if (!about || about === bot.id || !profile.heeds.includes(remark)) return
    suspicion.hear(from, about, HEARSAY[remark] ?? 0, remark === 'contradiction')
  }

  // Checks an alibi against where the bot last saw the speaker, shortly before the meeting.
  private check(bot: Thinker, speaker: string, spot: Spot, companion: string | null): void {
    const { trail, suspicion } = bot.brain
    const last = trail.during(speaker, this.calledAt - ALIBI_SECONDS, this.calledAt).at(-1)
    if (last && !nextTo(spots(this.building), last.spot, spot)) return suspicion.witness(speaker, 'contradiction', last.spot)
    if (companion === bot.id && !last) suspicion.know(speaker, HEARSAY.contradiction!)
  }

  private frame(bot: Thinker, meeting: Meeting): string | null {
    const crew = this.crew()
    const slandered = meeting.remarksSince(0).find((s) => s.from === bot.id && s.remark !== 'alibi' && crew.some((p) => p.id === s.about))
    if (slandered) return slandered.about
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
        if (this.scene.performing(p)) bot.brain.suspicion.exonerate(p.id)
        this.note(bot, p)
      })
  }

  private note(bot: Thinker, seen: Player): void {
    const spot = spotOf(this.building, seen)
    if (spot) bot.brain.trail.note(seen.id, spot, this.clock, this.profile().logSeconds)
  }

  private hasProof(bot: Thinker): boolean {
    const [[, clue] = []] = bot.brain.suspicion.found((id) => this.living(id))
    return !!clue && isAccusation(clue.remark)
  }

  private goalOf(bot: Thinker): Point | null {
    if (bot.brain.fleeing) return this.escapeRoute(bot) ?? null
    const cover = this.coverGoal(bot)
    if (cover) return cover
    const crew = bot.alive && bot.role === 'crewmate'
    if (crew && this.hasProof(bot) && bot.emergencies > 0) return this.building.spawn
    const sabotage = this.scene.sabotage()
    if (sabotage && crew) {
      // Bots split between the stations of a sabotage.
      const mates = this.thinkers().filter((p) => p.alive && p.role === 'crewmate')
      return sabotage.stations[mates.indexOf(bot) % sabotage.stations.length]
    }
    if (bot.alive) {
      const stroll = this.strollGoal(bot)
      if (stroll) return stroll
    }
    const task = bot.tasks.find(stationOf)
    return task ? stationOf(task)! : null
  }

  // Shows the bot to crewmates far from the body it left, until its kill is ready again.
  private coverGoal(bot: Thinker): Point | null {
    const { brain } = bot
    if (!brain.coverUntil) return null
    if (!bot.alive || this.clock >= brain.coverUntil || bot.killCooldown <= 0) {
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
    const since = this.clock - CROWD_SECONDS
    const crowd = (name: string) =>
      this.crew().filter((p) => trail.during(p.id, since, this.clock).some(({ spot }) => 'room' in spot && spot.room === name)).length
    const far = (name: string) => {
      const { x, y, width, height } = this.building.rooms[name]
      return !killedAt || distance({ x: x + width / 2, y: y + height / 2 }, killedAt) > SUSPICION_RANGE
    }
    const names = Object.keys(this.building.rooms).filter(far)
    const most = Math.max(0, ...names.map(crowd))
    if (!most) return null
    return bot.brain.pointIn(this.building, this.pick(names.filter((name) => crowd(name) === most))!)
  }

  // A few rooms to look at for a while, once a task is done.
  private strollGoal(bot: Thinker): Point | null {
    const { brain } = bot
    if (!brain.wander) {
      if (!brain.wanderDue) return null
      brain.wanderDue = false
      const count = 1 + Math.floor(this.scene.random() * WANDER_MAX_ROOMS)
      const until = this.clock + WANDER_MIN_SECONDS + this.scene.random() * WANDER_EXTRA_SECONDS
      brain.wander = { goal: this.roomToWander(bot), rooms: count, until }
      return brain.wander.goal
    }
    const walk = brain.wander
    const arrived = distance(bot, walk.goal) <= TASK_RANGE / 2
    if (this.clock >= walk.until || (arrived && walk.rooms <= 1)) {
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
    const style = this.profile().wander
    const here = spotOf(this.building, bot)
    const names = Object.keys(this.building.rooms).filter((name) => !(here && 'room' in here && here.room === name))
    if (style === 'random') return brain.pointIn(this.building, this.pick(names)!)
    const centerOf = (name: string) => ({
      x: this.building.rooms[name].x + this.building.rooms[name].width / 2,
      y: this.building.rooms[name].y + this.building.rooms[name].height / 2,
    })
    let options = names
    if (style === 'discreet') {
      const left = new Set(
        brain.trail
          .of(bot.id)
          .filter((visit) => this.clock - visit.to <= WANDER_REVISIT_SECONDS && 'room' in visit.spot)
          .map((visit) => ('room' in visit.spot ? visit.spot.room : '')),
      )
      const task = bot.tasks.find(stationOf)
      const station = task && stationOf(task)
      const near = names.filter((name) => !left.has(name) && (!station || distance(centerOf(name), station) <= WANDER_NEAR_TASK))
      if (near.length) options = near
    }
    const age = (name: string) => brain.trail.lastSeenIn(name, bot.id)
    const oldest = Math.min(...options.map(age))
    return brain.pointIn(this.building, this.pick(options.filter((name) => age(name) === oldest))!)
  }

  // The nearest crewmate in sight that no other crewmate is watching.
  private preyOf(bot: Thinker): Player | undefined {
    if (bot.role !== 'impostor' || !bot.alive || bot.killCooldown > 0 || bot.brain.fleeing) return undefined
    const stalks = this.profile().stalks
    return this.scene
      .players()
      .filter((p) => p.role === 'crewmate' && p.alive && !p.waiting && this.scene.watches(bot, p))
      .filter((p) => !this.isWatched(bot, p))
      .filter((p) => !stalks || this.isAlone(p, bot))
      .sort((a, b) => distance(bot, a) - distance(bot, b))[0]
  }

  // A stalking bot waits a few seconds once its kill is ready, and longer after a crewmate saw it.
  private mayStrike(bot: Thinker): boolean {
    const profile = this.profile()
    if (!profile.stalks) return true
    const { brain } = bot
    if (bot.killCooldown > 0) {
      brain.strikeAt = null
      return false
    }
    brain.strikeAt ??= this.clock + STRIKE_MIN_SECONDS + this.scene.random() * STRIKE_EXTRA_SECONDS
    if (profile.wary && this.clock - brain.seenAt < WARY_SECONDS) return false
    return this.clock >= brain.strikeAt
  }

  private isAlone(victim: Player, killer: Player): boolean {
    return !this.crew().some((p) => p !== victim && p !== killer && distance(p, victim) <= SUSPICION_RANGE)
  }

  private isWatched(actor: Player, victim?: Player): boolean {
    return this.scene.players().some((p) => p !== victim && p.alive && !p.waiting && p.role === 'crewmate' && this.scene.watches(p, actor))
  }

  private escapeRoute(bot: Thinker) {
    return this.building.vents
      .filter((vent) => distance(bot, vent) <= FLEE_VENT_RANGE)
      .sort((a, b) => distance(bot, a) - distance(bot, b))[0]
  }

  private prowl(bot: Thinker, dt: number): void {
    const actions = this.scene.actionsFor(bot)
    if (this.isWatched(bot, this.preyOf(bot))) bot.brain.seenAt = this.clock
    this.disrupt(bot, actions, dt)
    if (bot.brain.fleeing) return this.slipAway(bot, actions)
    if (!actions.kill || !this.mayStrike(bot)) return
    const victim = this.scene.players().find((p) => p.id === actions.kill)!
    if (this.isWatched(bot, victim)) return
    this.scene.act(bot.id, { kind: 'kill' })
    if (this.profile().covers) {
      bot.brain.killedAt = { x: victim.x, y: victim.y }
      bot.brain.coverUntil = this.clock + COVER_MIN_SECONDS + this.scene.random() * COVER_EXTRA_SECONDS
      bot.brain.coverGoal = null
    }
    if (this.scene.random() < this.profile().selfReportChance && this.scene.actionsFor(bot).report) {
      return this.scene.act(bot.id, { kind: 'report' })
    }
    bot.brain.fleeing = !!this.escapeRoute(bot)
  }

  private disrupt(bot: Thinker, actions: Actions, dt: number): void {
    const kinds = actions.sabotage ? this.scene.sabotages() : []
    const options = [...kinds, ...(actions.doors ? (['doors'] as const) : [])]
    if (!options.length || this.scene.random() >= BOT_SABOTAGE_PER_SECOND * dt) return
    const target = this.pick(options)!
    if (target !== 'doors') return this.scene.act(bot.id, { kind: 'sabotage', target })
    const victim = this.pick(this.crew())
    const spot = victim && spotOf(this.building, victim)
    if (spot && 'room' in spot) this.scene.act(bot.id, { kind: 'closeDoors', room: spot.room })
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
      const exits = linkedTo(this.building.vents, bot.vent!)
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
    if (!task || distance(bot, stationOf(task)!) > TASK_RANGE) return
    bot.working = task.id
    if (!bot.brain.work(dt)) return
    bot.brain.wanderDue = true
    this.scene.advance(bot, task.id)
  }
}
