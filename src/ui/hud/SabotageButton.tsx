import type { CSSProperties } from 'react'
import { SabotageIcon, type SabotageIconKind } from './SabotageIcon'
import { useCooldownRatio } from './useCooldownRatio'

interface Props {
  kind: SabotageIconKind
  label: string
  cooldown: number
  disabled: boolean
  expanded?: boolean
  onClick: () => void
}

export const SabotageButton = ({ kind, label, cooldown, disabled, expanded, onClick }: Props) => {
  const ratio = useCooldownRatio(cooldown)

  return (
    <button
      type="button"
      className="sabotage-button"
      style={{ '--cooldown': ratio } as CSSProperties}
      disabled={disabled}
      aria-expanded={expanded}
      aria-label={label}
      onClick={onClick}
    >
      <i aria-hidden />
      <SabotageIcon kind={kind} />
      <span>{label}</span>
      {cooldown > 0 && <small>{cooldown}</small>}
    </button>
  )
}
