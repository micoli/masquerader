import type { Tagged } from '../../shared/core/types'

export const PlayerTag = ({ player }: { player: Tagged | undefined }) => {
  if (!player) return <span>?</span>

  return (
    <span className="player-tag">
      <i style={{ background: player.color }} />
      {player.name}
    </span>
  )
}
