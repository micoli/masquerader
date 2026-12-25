import type { HostGame, HostGameFactory } from '@micoli/p2p-game'
import { RealWorld } from '../shared/realLife/realWorld'
import type { RealHostControls, RealProtocol } from './realProtocol'
import { loadRealSettings, saveRealSettings } from './realSettings'
import { loadSurvey, saveSurvey } from './surveyStore'

type Hosted = HostGame<RealProtocol>

const SILENCE = new Map<string, Map<string, number>>()

// The world of a real house seen as the game the host runs for the peer-to-peer module.
export class RealGame implements Hosted {
  readonly controls: RealHostControls = {
    start: () => this.world.start(),
    backToLobby: () => this.world.backToLobby(),
    pause: () => this.world.halt(null),
    resume: () => this.world.resume(),
    remove: (id) => this.world.remove(id),
    nameSurveyor: (id) => this.world.nameSurveyor(id),
    configure: (changes) => {
      this.world.configure(changes)
      saveRealSettings(this.world.settings)
    },
  }

  constructor(readonly world: RealWorld = new RealWorld()) {}

  get revision() {
    return this.world.revision
  }

  step: Hosted['step'] = (seconds) => this.world.step(seconds)
  add: Hosted['add'] = (id, name, arrival) => this.world.add(id, name, arrival.dress)
  has: Hosted['has'] = (id) => this.world.has(id)
  nameOf: Hosted['nameOf'] = (id) => this.world.nameOf(id)
  disconnect: Hosted['disconnect'] = (id) => this.world.disconnect(id)
  reconnect: Hosted['reconnect'] = (id) => this.world.reconnect(id)
  holdPlacesBut: Hosted['holdPlacesBut'] = (id) => this.world.holdPlacesBut(id)
  claimHost: Hosted['claimHost'] = (id) => void (this.world.host = id)
  setInput: Hosted['setInput'] = () => {}
  act: Hosted['act'] = (id, action) => {
    const { survey } = this.world
    this.world.act(id, action)
    if (this.world.survey !== survey) saveSurvey(this.world.survey)
  }
  snapshotFor: Hosted['snapshotFor'] = (id) => this.world.snapshotFor(id)
  successor: Hosted['successor'] = () => this.world.successor()
  // The players hear each other for real.
  hearing: Hosted['hearing'] = () => SILENCE
  save: Hosted['save'] = () => this.world.save()
}

export const realGames: HostGameFactory<RealProtocol, RealGame> = {
  create: () => {
    const game = new RealGame()
    game.world.configure(loadRealSettings())
    game.world.survey = loadSurvey()
    return game
  },
  restore: (save) => new RealGame(RealWorld.restore(save)),
}
