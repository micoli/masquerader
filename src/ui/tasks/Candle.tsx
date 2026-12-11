interface Props {
  index: number
  lit: boolean
  label: string
  onLight: () => void
}

export const Candle = ({ index, lit, label, onLight }: Props) => (
  <button className={lit ? 'candle lit' : 'candle'} data-candle={index} aria-label={label} aria-pressed={lit} onClick={onLight}>
    <span className="candle-flame" />
    <span className="candle-wax" />
  </button>
)
