import { sameSpot } from '../building/locate'
import { distance, type Player } from '../core/player'
import type { Action, Point } from '../core/types'
import type { SpecialRole } from '../roles/roles'
import { SPECS } from '../roles/roles'
import type { Meeting } from '../rules/meeting'
import type { Bot } from './bot'
import type { Scene } from './botDirector'
import type { PowerReach } from './difficulty'
import { spotOf } from './trail'

type Thinker = Player & { brain: Bot }

const SIMPLE: SpecialRole[] = ['fortuneTeller', 'bodyguard', 'butler', 'gambler', 'valet']
const BUTLER_PER_SECOND = 0.05
const ILLUSION_PER_SECOND = 0.02
const FORGE_LEAD = 10
const PROMPT_LEAD = 5
const SCENT_RANGE = 5

// What a power needs to know about the bots around it.
export interface Eyes {
  crew: () => Player[]
  watched: (actor: Player, victim?: Player) => boolean
  closestTo: (bot: Thinker, spot: Point, among: Player[]) => string | undefined
}

export class BotPowers {
  constructor(
    private readonly scene: Scene,
    private readonly eyes: Eyes,
  ) {}

  use(bot: Thinker, dt: number): void {
    const { special } = bot
    if (!special || !bot.alive || bot.vent || !this.permits(special)) return
    if (special === 'perfumer') this.keepScent(bot)
    if (special === 'bodyguard') this.heed(bot)
    if (SPECS[special].rhythm === 'passive') return
    const power = this.scene.actionsFor(bot).power
    if (!power?.ready) return
    const action = this.plan(bot, special, power.target, dt)
    if (action) this.scene.act(bot.id, action)
  }

  bet(bot: Thinker, target: string | null): void {
    if (bot.special !== 'gambler' || !this.permits('gambler')) return
    this.scene.act(bot.id, { kind: 'bet', target })
  }

  // Posts a suspicion in the name of a crewmate other than the one it targets.
  forge(bot: Thinker, meeting: Meeting, aim: () => string | null): void {
    if (bot.special !== 'falseWitness' || !bot.alive || !this.permits('falseWitness')) return
    if (!meeting.remarksSince(0).some((said) => said.from === bot.id)) return
    if (!this.scene.actionsFor(bot).power?.ready) return
    const about = aim()
    if (!about) return
    const authors = this.eyes.crew().filter((p) => p.id !== about && !meeting.muted.has(p.id))
    const author = authors[Math.floor(this.scene.random() * authors.length)]
    if (author) this.scene.act(bot.id, { kind: 'power', target: author.id, about })
  }

  // What the notebook and the scent say about the body, as clues against the players near it.
  read(bot: Thinker, body: (Point & { id: string }) | undefined): void {
    if (!bot.alive || !bot.special || !this.permits(bot.special)) return
    const notes = this.scene.notebook(bot.id)
    const fresh = notes.slice(bot.brain.notesRead)
    bot.brain.notesRead = notes.length
    if (!body) return
    const scene = spotOf(this.scene.building(), body)
    const suspect = (id: string) => id !== bot.id && id !== body.id && bot.brain.suspicion.witness(id, 'nearBody')
    fresh.forEach((note) => {
      if (note.kind === 'register') {
        note.rooms.filter((entry) => scene && sameSpot({ room: entry.room }, scene)).forEach((entry) => entry.players.forEach(suspect))
      }
      if (note.kind === 'door' && scene && sameSpot({ room: note.room }, scene)) suspect(note.player)
    })
    const { scented, scentTrail } = bot.brain
    if (scented && scentTrail.some((point) => distance(point, body) <= SCENT_RANGE)) suspect(scented)
  }

  // A foiled kill is judged when the warning comes, while the culprit is still close to the ward.
  private heed(bot: Thinker): void {
    const notes = this.scene.notebook(bot.id)
    notes.slice(bot.brain.warnings).forEach((note) => note.kind === 'warning' && this.warned(bot, note.victim))
    bot.brain.warnings = notes.length
  }

  private warned(bot: Thinker, victimId: string): void {
    const victim = this.scene.players().find((p) => p.id === victimId)
    if (!victim) return
    const others = this.scene.players().filter((p) => p !== bot && p !== victim && p.alive)
    const culprit = this.eyes.closestTo(bot, victim, others)
    if (culprit) bot.brain.suspicion.witness(culprit, 'nearBody')
  }

  private keepScent(bot: Thinker): void {
    bot.brain.scentTrail = this.scene.trail(bot.id)
  }

  permits(role: SpecialRole): boolean {
    const reach: PowerReach = this.scene.reach()
    if (reach === 'none') return false
    return reach === 'all' || SIMPLE.includes(role)
  }

  private plan(bot: Thinker, role: SpecialRole, target: string | null, dt: number): Action | null {
    switch (role) {
      case 'fortuneTeller':
      case 'valet':
        return { kind: 'power' }
      case 'butler':
        return this.scene.random() < BUTLER_PER_SECOND * dt ? { kind: 'power' } : null
      case 'bodyguard':
      case 'perfumer':
        return this.pickWard(bot, role)
      case 'doorman':
        return { kind: 'power', room: this.pick(Object.keys(this.scene.building().rooms)) }
      case 'pickpocket':
        return this.stealth(bot, target)
      case 'forger':
        return target && bot.killCooldown <= FORGE_LEAD ? { kind: 'power' } : null
      case 'prompter':
        return this.darken(bot)
      case 'illusionist':
        return !this.eyes.watched(bot) && this.scene.random() < ILLUSION_PER_SECOND * dt ? { kind: 'power' } : null
      default:
        return null
    }
  }

  private pickWard(bot: Thinker, role: SpecialRole): Action | null {
    const [ward] = this.scene
      .players()
      .filter((p) => p !== bot && p.alive && !p.waiting && !p.vent && this.scene.watches(bot, p))
      .sort((a, b) => distance(bot, a) - distance(bot, b))
    if (!ward) return null
    if (role === 'perfumer') {
      bot.brain.scented = ward.id
      bot.brain.scentTrail = []
    }
    return { kind: 'power', target: ward.id }
  }

  private stealth(bot: Thinker, target: string | null): Action | null {
    const victim = this.scene.players().find((p) => p.id === target)
    if (!victim || this.eyes.watched(bot, victim)) return null
    return { kind: 'power' }
  }

  // Puts out the lights of the room where the next kill is about to happen.
  private darken(bot: Thinker): Action | null {
    if (bot.killCooldown > PROMPT_LEAD) return null
    if (!this.eyes.crew().some((p) => this.scene.watches(bot, p))) return null
    const here = spotOf(this.scene.building(), bot)
    return here && 'room' in here ? { kind: 'power', room: here.room } : null
  }

  private pick<T>(list: T[]): T | undefined {
    return list[Math.floor(this.scene.random() * list.length)]
  }
}
