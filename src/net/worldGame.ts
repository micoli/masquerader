import type { HostGame, HostGameFactory } from '@micoli/p2p-game'
import { World } from '../shared/core/world'
import { loadHostSettings, saveHostSettings } from './hostSettings'
import type { GameProtocol } from './protocol'
import type { HostControls } from './session'

// The world seen as the game the host runs for the peer-to-peer module.
export class WorldGame implements HostGame<GameProtocol> {
  readonly controls: HostControls = {
    start: () => this.world.start(),
    backToLobby: () => this.world.backToLobby(),
    addBot: () => this.world.addBot(),
    removeBot: () => this.world.removeBot(),
    configure: (changes) => {
      this.world.configure(changes)
      saveHostSettings(this.world.settings)
    },
  }

  constructor(readonly world: World = new World()) {}

  get revision() {
    return this.world.revision
  }

  step: HostGame<GameProtocol>['step'] = (seconds) => this.world.step(seconds)
  add: HostGame<GameProtocol>['add'] = (id, name, arrival) => this.world.add(id, name, false, arrival.dress)
  has: HostGame<GameProtocol>['has'] = (id) => this.world.has(id)
  nameOf: HostGame<GameProtocol>['nameOf'] = (id) => this.world.nameOf(id)
  disconnect: HostGame<GameProtocol>['disconnect'] = (id) => this.world.disconnect(id)
  reconnect: HostGame<GameProtocol>['reconnect'] = (id) => this.world.reconnect(id)
  holdPlacesBut: HostGame<GameProtocol>['holdPlacesBut'] = (id) => this.world.holdPlacesBut(id)
  claimHost: HostGame<GameProtocol>['claimHost'] = (id) => void (this.world.host = id)
  setInput: HostGame<GameProtocol>['setInput'] = (id, input) => this.world.setInput(id, input)
  act: HostGame<GameProtocol>['act'] = (id, action) => this.world.act(id, action)
  snapshotFor: HostGame<GameProtocol>['snapshotFor'] = (id) => this.world.snapshotFor(id)
  successor: HostGame<GameProtocol>['successor'] = () => this.world.successor()
  hearing: HostGame<GameProtocol>['hearing'] = () => this.world.hearing()
  save: HostGame<GameProtocol>['save'] = () => this.world.save()
}

export const worldGames: HostGameFactory<GameProtocol, WorldGame> = {
  create: () => {
    const game = new WorldGame()
    game.world.configure(loadHostSettings())
    return game
  },
  restore: (save) => new WorldGame(World.restore(save)),
}
