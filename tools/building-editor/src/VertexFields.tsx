import { useRef, useState } from 'react'

interface Props {
  point: [number, number]
  onChange: (point: [number, number]) => void
}

const hundredth = (n: number) => Math.round(n * 100) / 100

const AXES = ['x', 'y'] as const

export const VertexFields = ({ point, onChange }: Props) => {
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const cancelled = useRef(false)

  const commit = (axis: 0 | 1) => {
    const key = AXES[axis]
    const text = drafts[key]
    setDrafts(({ [key]: _dropped, ...rest }) => rest)
    if (cancelled.current) {
      cancelled.current = false
      return
    }
    if (text === undefined || text.trim() === '') return
    const value = Number(text.replace(',', '.'))
    if (!Number.isFinite(value) || value < 0) return
    const next = hundredth(value)
    if (next === point[axis]) return
    onChange(axis === 0 ? [next, point[1]] : [point[0], next])
  }

  return (
    <>
      {AXES.map((key, axis) => (
        <label key={key}>
          vertex {key}
          <input
            type="text"
            inputMode="decimal"
            value={drafts[key] ?? String(point[axis])}
            onChange={(e) => setDrafts({ ...drafts, [key]: e.target.value })}
            onBlur={() => commit(axis as 0 | 1)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
              if (e.key === 'Escape') {
                cancelled.current = true
                e.currentTarget.blur()
              }
            }}
          />
        </label>
      ))}
    </>
  )
}
