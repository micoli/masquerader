import { useEffect } from 'react'
import { portraitOf } from '../../game/portrait'
import { outfitKey } from '../../shared/core/outfit'
import type { PlayerInfo } from '../../shared/core/types'

// Draws the portraits ahead of the first meeting, so that its cards show them at once.
export const usePreparedPortraits = (roster: PlayerInfo[] | undefined) => {
  const key = roster?.map((player) => `${outfitKey(player.outfit)}|${player.color}`).join(',') ?? ''

  useEffect(() => roster?.forEach((player) => void portraitOf(player.outfit, player.color).catch(() => undefined)), [key])
}
