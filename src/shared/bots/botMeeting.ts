import { doorLinks, nearSpot, nextTo, sameSpot, spots } from '../building/locate'
import { distance } from '../core/player'
import type { Point, RemarkEntry, Spot } from '../core/types'
import { isAccusation, type Meeting, type Said } from '../rules/meeting'
import { type BotEyes, SUSPICION_RANGE } from './botEyes'
import type { BotPowers } from './botPowers'
import type { Scene, Thinker } from './botScene'
import { HEARSAY, PROOF } from './suspicion'
import { spotOf } from './trail'

// Players move fast: only a sighting at the very call of the meeting can belie an alibi.
const ALIBI_SECONDS = 1
const CONFIRMED = 2
const RANDOM_VOTE_CHANCE = 0.6

export class BotMeeting {
  calledAt = 0
  body: (Point & { id: string }) | undefined

  constructor(
    private readonly scene: Scene,
    private readonly eyes: BotEyes,
    private readonly powers: BotPowers,
  ) {}

  // Suspects whoever was last seen closest to the body.
  recall(body: (Point & { id: string }) | undefined): void {
    this.calledAt = this.eyes.clock
    this.body = body
    this.eyes.thinkers().forEach((bot) => {
      bot.brain.attend(this.eyes.profile().reactionSeconds)
      if (!body || !bot.alive || bot.role !== 'crewmate') return
      const [closest] = [...bot.brain.sightings]
        .filter(([id, seen]) => id !== body.id && this.eyes.clock - seen.time <= this.eyes.profile().memorySeconds)
        .filter(([, seen]) => distance(seen, body) <= SUSPICION_RANGE)
        .sort(([, a], [, b]) => distance(a, body) - distance(b, body))
      if (closest) bot.brain.suspicion.witness(closest[0], 'nearBody')
    })
    this.eyes.thinkers().forEach((bot) => this.powers.read(bot, body))
  }

  deliberate(meeting: Meeting, dt: number): void {
    this.eyes
      .thinkers()
      .filter((bot) => bot.alive && !bot.waiting)
      .forEach((bot) => {
        if (bot.role === 'crewmate') this.listen(bot, meeting)
        if (bot.brain.wantsToSpeak(dt)) this.speak(bot, meeting)
        if (bot.special === 'falseWitness') this.powers.forge(bot, meeting, () => this.frame(bot, meeting))
        if (meeting.stage !== 'voting' || meeting.hasVoted(bot.id) || !bot.brain.wantsToVote(dt)) return
        const companion = meeting.remarksSince(0).find((said) => said.from === bot.id && said.remark === 'alibi')?.about
        const [, clue] = bot.brain.suspicion.found((id) => id === companion)[0] ?? []
        const covered = (id: string) => id === companion && !(clue && (isAccusation(clue.remark) || clue.remark === 'contradiction'))
        const others = (id: string) => id !== bot.id && this.eyes.living(id) && !covered(id)
        const choice =
          bot.role === 'impostor' ? this.frame(bot, meeting) : bot.brain.suspicion.prime(others, this.eyes.profile().weighsCredibility)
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
      .found((id) => id !== bot.id && this.eyes.living(id))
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
          about === bot.id && (isAccusation(remark) || remark === 'contradiction') && !dead && this.eyes.living(from),
      )?.from
    if (!accuser || bot.brain.suspicion.trusts(accuser) || mine.some((said) => said.remark === 'suspect' && said.about === accuser))
      return null
    return { remark: 'suspect', about: accuser }
  }

  // An impostor covers itself with an alibi, then turns suspicion against a crewmate.
  private feign(bot: Thinker, meeting: Meeting, mine: readonly Said[]): RemarkEntry | null {
    if (!mine.some((said) => said.remark === 'alibi')) return this.cover(bot, meeting)
    const retort = this.retort(bot, meeting, mine)
    if (retort && this.eyes.crew().some((p) => p.id === retort.about)) return retort
    if (mine.some((said) => said.remark !== 'alibi' && said.about)) return null
    return this.scene.random() < this.eyes.profile().slanderChance ? this.slander(bot, meeting) : null
  }

  // The truth when someone could belie it, otherwise a room where the impostor saw nobody.
  private cover(bot: Thinker, meeting: Meeting): RemarkEntry {
    const { trail } = bot.brain
    const profile = this.eyes.profile()
    const partner = this.scene.players().find((p) => p !== bot && p.alive && p.role === 'impostor')
    const echoed = meeting.remarksSince(0).find((said) => said.remark === 'alibi' && said.from === partner?.id && said.about === bot.id)
    if (echoed?.spot) return { remark: 'alibi', about: echoed.from, spot: echoed.spot }
    const truth = trail.of(bot.id).at(-1)?.spot
    const since = this.calledAt - ALIBI_SECONDS
    const seers = this.eyes.crew().filter((p) => trail.during(p.id, since, this.calledAt).length)
    if (profile.liesCarefully && truth && seers.length) {
      const witness = seers.find((p) => trail.during(p.id, since, this.calledAt).some((visit) => sameSpot(visit.spot, truth)))
      return { remark: 'alibi', about: witness?.id ?? null, spot: truth }
    }
    const watched = this.eyes.crew().flatMap((p) => trail.during(p.id, since, this.calledAt).map((visit) => visit.spot))
    const scene = this.body && spotOf(this.eyes.building, this.body)
    const rooms = spots(this.eyes.building).filter((spot) => 'room' in spot)
    const safe = profile.liesCarefully
      ? rooms.filter((spot) => !watched.some((seen) => nearSpot(seen, spot)) && !(scene && nearSpot(scene, spot)))
      : rooms
    const spot = this.eyes.pick(safe) ?? truth ?? rooms[0]!
    return { remark: 'alibi', about: profile.vouchesForPartner && partner ? partner.id : null, spot }
  }

  // Piles on a crewmate already suspected, or names one seen near the body.
  private slander(bot: Thinker, meeting: Meeting): RemarkEntry | null {
    const crew = this.eyes.crew()
    const said = meeting.remarksSince(0).filter((s) => s.from !== bot.id && !s.dead && s.remark !== 'alibi' && s.remark !== 'doubt')
    const mentions = (id: string) => said.filter((s) => s.about === id).length
    const [suspected] = [...crew].filter((p) => mentions(p.id)).sort((a, b) => mentions(b.id) - mentions(a.id))
    const seen = this.body && this.eyes.closestTo(bot, this.body, crew)
    const target = suspected?.id ?? seen ?? this.eyes.pick(crew)?.id
    if (!target) return null
    const vouched = meeting.remarksSince(0).some((s) => s.remark === 'alibi' && (s.about === target || (s.from === target && s.about)))
    if (this.eyes.profile().framesBoldly && !vouched && !meeting.accusations().length) return { remark: 'sawKill', about: target }
    return { remark: target === seen ? 'nearBody' : 'suspect', about: target }
  }

  // Where the bot was just before the meeting, preferably with whoever already named it as a companion.
  private alibiOf(bot: Thinker, meeting: Meeting): RemarkEntry | null {
    const { trail } = bot.brain
    const last = trail.of(bot.id).at(-1)
    if (!last) return null
    const since = Math.max(last.from, this.calledAt - ALIBI_SECONDS)
    const together = (id: string) =>
      id !== bot.id && this.eyes.living(id) && trail.during(id, since, last.to).some((visit) => sameSpot(visit.spot, last.spot))
    const vouched = meeting.remarksSince(0).find((said) => said.remark === 'alibi' && said.about === bot.id && together(said.from))?.from
    const companion = vouched ?? this.scene.players().find((p) => together(p.id))?.id ?? null
    return { remark: 'alibi', about: companion, spot: last.spot }
  }

  adjourn(): void {
    this.eyes.thinkers().forEach((bot) => bot.brain.adjourn(this.eyes.profile().keepsContradictions))
  }

  private listen(bot: Thinker, meeting: Meeting): void {
    const said = meeting.remarksSince(bot.brain.heard)
    bot.brain.heard += said.length
    said.filter(({ from, dead }) => from !== bot.id && !dead).forEach((remark) => this.weigh(bot, meeting, remark))
  }

  private weigh(bot: Thinker, meeting: Meeting, { from, remark, about, spot }: Said): void {
    const { suspicion } = bot.brain
    const profile = this.eyes.profile()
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
    if (last && !nextTo(spots(this.eyes.building), last.spot, spot, doorLinks(this.eyes.building)))
      return suspicion.witness(speaker, 'contradiction', last.spot)
    if (companion === bot.id && !last) suspicion.know(speaker, HEARSAY.contradiction!)
  }

  private frame(bot: Thinker, meeting: Meeting): string | null {
    const crew = this.eyes.crew()
    const slandered = meeting.remarksSince(0).find((s) => s.from === bot.id && s.remark !== 'alibi' && crew.some((p) => p.id === s.about))
    if (slandered) return slandered.about
    const accused = meeting.accusations().find((id) => crew.some((p) => p.id === id))
    if (accused) return accused
    if (this.scene.random() >= RANDOM_VOTE_CHANCE) return null
    return crew[Math.floor(this.scene.random() * crew.length)]?.id ?? null
  }
}
