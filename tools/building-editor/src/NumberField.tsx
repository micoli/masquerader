interface Props {
  label: string
  value: number
  onChange: (value: number) => void
}

export const NumberField = ({ label, value, onChange }: Props) => (
  <label>
    {label}
    <input type="number" step="0.5" value={value} onChange={(e) => onChange(Number(e.target.value))} />
  </label>
)
