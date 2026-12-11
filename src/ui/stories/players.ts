import { READY_MADE_OUTFITS } from '../../shared/core/outfit'
import type { PlayerInfo } from '../../shared/core/types'

export const SELF = 'self'

export const player = (id: string, name: string, color: string, dead = false): PlayerInfo => ({
  id,
  name,
  color,
  outfit: READY_MADE_OUTFITS[name] ?? READY_MADE_OUTFITS.Arlequin,
  bot: id !== SELF,
  connected: true,
  waiting: false,
  dead,
})
