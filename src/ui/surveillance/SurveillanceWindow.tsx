import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/language'
import type { Universe } from '../../shared/building/buildingSchema'

interface Props {
  universe: Universe
  // Without the tint of the universe.
  trueColours?: boolean
  room: string
  position: number
  count: number
  onStep: (step: number) => void
  onClose: () => void
  // The picture is lost to static.
  scrambled?: boolean
  children?: ReactNode
}

export const SurveillanceWindow = ({ universe, trueColours, room, position, count, onStep, onClose, scrambled, children }: Props) => {
  const { t } = useI18n()
  return (
    <div
      className="task-modal surveillance"
      data-universe={universe}
      data-true-colours={trueColours || undefined}
      role="dialog"
      aria-label={t.surveillance}
    >
      <header>
        <button aria-label={t.close} onClick={onClose}>
          ✕
        </button>
        <h3>{t.surveillance}</h3>
      </header>
      <div className={scrambled ? 'surveillance-screen scrambled' : 'surveillance-screen'}>{children}</div>
      <p className="surveillance-caption" role="status">
        {t.rooms[room] ?? room} · {position}/{count}
      </p>
      <div className="surveillance-buttons">
        <button className="brass-button" onClick={() => onStep(-1)}>
          ◀ {t.previousCamera}
        </button>
        <button className="brass-button" onClick={() => onStep(1)}>
          {t.nextCamera} ▶
        </button>
      </div>
    </div>
  )
}
