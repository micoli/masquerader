import { useState } from 'react'
import { useI18n } from '../../i18n/language'

const SWITCHES = 5

const randomPanel = () => {
  const panel = Array.from({ length: SWITCHES }, () => Math.random() < 0.5)
  return panel.every(Boolean) ? panel.map((_, i) => i > 0) : panel
}

export const LightsGame = ({ onDone }: { onDone: () => void }) => {
  const { t } = useI18n()
  const [panel, setPanel] = useState(randomPanel)

  const flip = (index: number) => {
    const next = panel.map((on, i) => (i === index ? !on : on))
    setPanel(next)
    if (next.every(Boolean)) onDone()
  }

  return (
    <>
      <p>{t.lightsHint}</p>
      <div className="switches">
        {panel.map((on, index) => (
          <button key={index} aria-pressed={on} onClick={() => flip(index)}>
            {on ? '▲' : '▼'}
          </button>
        ))}
      </div>
    </>
  )
}
