import { angleOf, TURN_STEPS, wrapTurn } from '../../../src/shared/building/furnish'

interface Props {
  turn: number
  withLabel: boolean
  onChange: (turn: number) => void
}

const RADIUS = 42
const LABEL_RADIUS = 58
const MARK_EVERY = TURN_STEPS / 8
const STEPS = Array.from({ length: TURN_STEPS }, (_, step) => step)

const degreesOf = (turn: number) => (turn * 360) / TURN_STEPS

// South sits at the bottom, as on the plan.
const at = (turn: number, radius: number) => ({
  x: Math.sin(angleOf(turn)) * radius,
  y: Math.cos(angleOf(turn)) * radius,
})

export const TurnDial = ({ turn, onChange, withLabel }: Props) => {
  const current = wrapTurn(turn)
  const hand = at(current, RADIUS)

  return (
    <div className="turn-dial">
      {withLabel && <span>turn</span>}
      <div className="turn-control">
        <svg viewBox="-72 -72 144 144" role="radiogroup" aria-label="turn">
          <circle className="ring" r={RADIUS} />
          <line className="hand" x2={hand.x} y2={hand.y} />
          {STEPS.map((step) => {
            const { x, y } = at(step, RADIUS)
            const marked = step % MARK_EVERY === 0
            const label = at(step, LABEL_RADIUS)
            return (
              <g key={step} role="radio" aria-checked={step === current} aria-label={`${degreesOf(step)}°`} onClick={() => onChange(step)}>
                {marked && (
                  <text x={label.x} y={label.y}>
                    {degreesOf(step)}
                  </text>
                )}
                <circle className={step === current ? 'position on' : 'position'} cx={x} cy={y} r={marked ? 5 : 3} />
                <circle className="target" cx={x} cy={y} r={5.5} />
              </g>
            )
          })}
        </svg>
        <div className="turn-steps">
          <button type="button" aria-label="turn one step further" onClick={() => onChange(wrapTurn(current + 1))}>
            +
          </button>
          <output>{degreesOf(current)}°</output>
          <button type="button" aria-label="turn one step back" onClick={() => onChange(wrapTurn(current - 1))}>
            −
          </button>
        </div>
      </div>
    </div>
  )
}
