import type { HostGameFactory } from '@micoli/p2p-game'
import { isRealSave, isRealSnapshot, REAL_LIFE } from '../shared/realLife/types'
import type { GameProtocol } from './protocol'
import type { RealSession } from './realProtocol'
import type { Session, SessionState } from './session'
import { type WorldGame, worldGames } from './worldGame'

export type GameMode = '3d' | typeof REAL_LIFE

type Games = HostGameFactory<GameProtocol, WorldGame>

let realGames: Games | null = null
let loading: Promise<void> | null = null

// The real-life mode is only downloaded by those who play it. A failed download can be tried again.
export const loadRealLife = (): Promise<void> => {
  loading ??= import('./realGame').then(
    (module) => void (realGames = module.realGames as unknown as Games),
    (error) => {
      loading = null
      throw error
    },
  )
  return loading
}

const loadedRealGames = (): Games => {
  if (!realGames) throw new Error('The real-life mode is not loaded')
  return realGames
}

// The peer-to-peer module carries both games as one: each side tells them apart by the mode they carry.
export const gamesOf = (mode: GameMode): Games => ({
  create: () => (mode === REAL_LIFE ? loadedRealGames() : worldGames).create(),
  restore: (save) => (isRealSave(save) ? loadedRealGames() : worldGames).restore(save),
})

export const isRealState = ({ snapshot }: SessionState): boolean => isRealSnapshot(snapshot)

// Only for a session whose snapshots carry the mode.
export const asRealSession = (session: Session): RealSession => session as unknown as RealSession
