import { useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'

const COUNT = 6
const DUST = 28

const randomPercent = () => 5 + Math.random() * 80
const spread = (range: number) => (Math.random() - 0.5) * range

const dust = (): CSSProperties =>
  ({
    left: `${Math.random() * 100}%`,
    '--drift': `${spread(40)}px`,
    animationDelay: `${Math.random() * 0.5}s`,
  }) as CSSProperties

export const TargetsGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [butterflies, setButterflies] = useState(() =>
    Array.from({ length: COUNT }, (_, id) => ({
      id,
      left: randomPercent(),
      top: randomPercent(),
      caught: false,
      flight: { '--dx': `${spread(220)}px`, '--dy': `${-110 - Math.random() * 60}px`, animationDelay: `${id * 60}ms` },
    })),
  )
  const [sparkles] = useState(() => Array.from({ length: DUST }, dust))

  const hit = (id: number) => {
    const next = butterflies.map((item) => (item.id === id ? { ...item, caught: true } : item))
    setButterflies(next)
    if (next.every((item) => item.caught)) onDone()
  }

  return (
    <>
      <p>{t.targetsHint}</p>
      <div className="targets">
        {butterflies.map(({ id, left, top, caught, flight }) =>
          validated ? (
            <span key={id} className="butterfly release" style={{ left: `${left}%`, top: `${top}%`, ...flight } as CSSProperties}>
              🦋
            </span>
          ) : (
            !caught && (
              <button key={id} style={{ left: `${left}%`, top: `${top}%` }} onPointerDown={() => hit(id)}>
                🦋
              </button>
            )
          ),
        )}
        {validated && (
          <div className="dust" aria-hidden="true">
            {sparkles.map((style, index) => (
              <i key={index} style={style} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
