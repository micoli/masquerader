import type { Rect } from '../../../src/shared/building/furnish'
import { NumberField } from './NumberField'

interface Props {
  rect: Rect
  onChange: (rect: Rect) => void
}

export const RectFields = ({ rect, onChange }: Props) => (
  <>
    {(['x', 'y', 'width', 'height'] as const).map((key) => (
      <NumberField
        key={key}
        label={key}
        value={rect[key]}
        onChange={(value) => onChange({ ...rect, [key]: Math.max(key === 'width' || key === 'height' ? 1 : 0, Math.round(value)) })}
      />
    ))}
  </>
)
