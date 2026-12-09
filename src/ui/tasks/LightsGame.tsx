import { useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { drawLightsPuzzle, sameLights } from './lightsPattern'
import { TaskLayout } from './TaskLayout'
import './LightsGame.css'

const SWITCHES = 5

export const LightsGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [{ pattern, panel: initial }] = useState(() => drawLightsPuzzle(SWITCHES, Math.random))
  const [panel, setPanel] = useState(initial)

  const flip = (index: number) => {
    const next = panel.map((on, i) => (i === index ? !on : on))
    setPanel(next)
    if (sameLights(next, pattern)) onDone()
  }

  return (
    <TaskLayout hint={t.lightsHint}>
      <div className={validated ? 'fusebox manor-panel lit' : 'fusebox manor-panel'}>
        <div className="pattern" aria-hidden="true">
          <small>{t.lightsPattern}</small>
          <div>
            {pattern.map((on, index) => (
              <span key={index} className={on ? 'lamp on' : 'lamp'} />
            ))}
          </div>
        </div>
        <div className="switches">
          {panel.map((on, index) => (
            <button
              key={index}
              style={{ '--i': index } as CSSProperties}
              aria-pressed={on}
              aria-label={`${index + 1} : ${pattern[index] ? t.lightOn : t.lightOff}`}
              onClick={() => flip(index)}
            >
              <span className="bulb" />
              <span className="lever" />
            </button>
          ))}
        </div>
      </div>
    </TaskLayout>
  )
}
