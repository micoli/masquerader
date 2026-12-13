import type { Outfit } from '../../shared/core/outfit'
import { usePortrait } from './usePortrait'

interface Props {
  outfit: Outfit
  color: string
}

// Ringed with the player's colour, which also fills it until the picture is drawn.
export const Portrait = ({ outfit, color }: Props) => {
  const url = usePortrait(outfit, color)

  return (
    <span className="portrait" style={{ borderColor: color, background: url ? undefined : color }}>
      {url && <img src={url} alt="" />}
    </span>
  )
}
