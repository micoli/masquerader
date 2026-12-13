import { type CSSProperties, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { FIBONACCI, MAX_TOTAL, randomTarget, toggle, total } from './levers'
import { TaskLayout } from './TaskLayout'
import './LeversGame.css'

export const LeversGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [target] = useState(randomTarget)
  const [pulled, setPulled] = useState(() => FIBONACCI.map(() => false))
  const sum = total(pulled)
  const over = sum > target

  const pull = (lever: number) => {
    if (validated) return
    const next = toggle(pulled, lever)
    setPulled(next)
    if (total(next) === target) onDone()
  }

  const classes = ['levers', 'manor-panel', over && 'over', validated && 'cheering'].filter(Boolean).join(' ')

  return (
    <TaskLayout
      hint={t.leversHint}
      status={validated ? <span className="recorded">✓ {t.leversDone}</span> : over && <span className="levers-over">{t.leversOver}</span>}
    >
      <div className={classes}>
        <div className="gauge" role="status" aria-label={`${t.leversTotal} ${sum} / ${target}`}>
          <div className="line goal">
            <span className="name">{t.leversGoal}</span>
            <b>{target}</b>
            <div className="segments">
              {Array.from({ length: MAX_TOTAL }, (_, index) => (
                <i key={index} className={index < target ? 'on' : undefined} />
              ))}
            </div>
          </div>
          <div className="line now">
            <span className="name">{t.leversTotal}</span>
            <b>{sum}</b>
            <div className="segments">
              {Array.from({ length: MAX_TOTAL }, (_, index) => (
                <i
                  key={index}
                  className={index < sum ? (index < target ? 'on' : 'on excess') : undefined}
                  style={{ '--i': index } as CSSProperties}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="bank" role="group" aria-label={t.leversBoard}>
          {FIBONACCI.map((value, index) => (
            <button
              key={value}
              className={pulled[index] ? 'rod pulled' : 'rod'}
              style={{ '--index': index } as CSSProperties}
              aria-pressed={pulled[index]}
              aria-label={`${t.leversLever} ${value}`}
              onClick={() => pull(index)}
            >
              <span className="slot">
                <span className="grip" />
              </span>
              <b>{value}</b>
            </button>
          ))}
        </div>
      </div>
    </TaskLayout>
  )
}
