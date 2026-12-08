import { useState } from 'react'
import { useI18n } from '../../i18n/language'

const COUNT = 6

const randomPercent = () => 5 + Math.random() * 80

export const TargetsGame = ({ onDone }: { onDone: () => void }) => {
  const { t } = useI18n()
  const [targets, setTargets] = useState(() =>
    Array.from({ length: COUNT }, (_, id) => ({ id, left: randomPercent(), top: randomPercent() })),
  )

  const hit = (id: number) => {
    const next = targets.filter((target) => target.id !== id)
    setTargets(next)
    if (!next.length) onDone()
  }

  return (
    <>
      <p>{t.targetsHint}</p>
      <div className="targets">
        {targets.map(({ id, left, top }) => (
          <button key={id} style={{ left: `${left}%`, top: `${top}%` }} onPointerDown={() => hit(id)}>
            🦋
          </button>
        ))}
      </div>
    </>
  )
}
