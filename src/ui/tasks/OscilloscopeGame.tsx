import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { cycle, INDICATORS, type Indicator, matches, randomPuzzle, type Signal, trace, valueLabel } from './oscilloscope'
import { TaskLayout } from './TaskLayout'
import './OscilloscopeGame.css'

const WIDTH = 240
const HEIGHT = 120
const SAMPLES = 240
const SWEEP_PER_SECOND = 0.25

const path = (signal: Signal, offset: number) =>
  trace(signal, SAMPLES, offset)
    .map(
      (height, index) =>
        `${index === 0 ? 'M' : 'L'}${((index / (SAMPLES - 1)) * WIDTH).toFixed(1)} ${(HEIGHT / 2 - height * (HEIGHT / 2 - 8)).toFixed(1)}`,
    )
    .join('')

export const OscilloscopeGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [{ target, start }] = useState(randomPuzzle)
  const [signal, setSignal] = useState(start)
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const begin = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      setOffset(((now - begin) / 1000) * SWEEP_PER_SECOND)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  const labels: Record<Indicator, string> = { frequency: t.oscFrequency, amplitude: t.oscAmplitude, phase: t.oscPhase }

  const turn = (indicator: Indicator) => {
    const next = cycle(signal, indicator)
    setSignal(next)
    if (matches(next, target)) onDone()
  }

  return (
    <TaskLayout hint={t.oscilloscopeHint} status={validated && <span className="recorded">✓ {t.oscilloscopeDone}</span>}>
      <div className={validated ? 'oscilloscope manor-panel locked' : 'oscilloscope manor-panel'}>
        <svg className="scope" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={t.oscilloscopeScreen}>
          <path className="grid" d={`M0 ${HEIGHT / 2}H${WIDTH}M${WIDTH / 2} 0V${HEIGHT}`} />
          <path className="reference" d={path(target, offset)} />
          <path className="trace" d={path(signal, offset)} />
        </svg>
        <div className="knobs">
          {INDICATORS.map((indicator) => (
            <button
              key={indicator}
              className={signal[indicator] === target[indicator] ? 'knob matched' : 'knob'}
              onClick={() => turn(indicator)}
            >
              <small>{labels[indicator]}</small>
              <output>{valueLabel(indicator, signal)}</output>
            </button>
          ))}
        </div>
      </div>
    </TaskLayout>
  )
}
