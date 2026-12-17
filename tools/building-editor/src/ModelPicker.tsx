import { useEffect, useRef, useState } from 'react'
import { ModelThumb } from './ModelThumb'

interface Props {
  value: string
  models: string[]
  onChange: (model: string) => void
}

export const ModelPicker = ({ value, models, onChange }: Props) => {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const matches = models.filter((model) => model.includes(filter.trim().toLowerCase()))

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const toggle = () => {
    setFilter('')
    setOpen(!open)
  }

  const pick = (model: string) => {
    setOpen(false)
    if (model !== value) onChange(model)
  }

  return (
    <div className="model-picker" ref={root}>
      <button type="button" className="model-current" onClick={toggle}>
        <ModelThumb model={value} />
        <span>{value}</span>
      </button>
      {open && (
        <div className="model-popup">
          <input
            autoFocus
            type="search"
            placeholder="filter…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false)
              if (e.key === 'Enter' && matches[0]) pick(matches[0])
            }}
          />
          <ul>
            {matches.map((model) => (
              <li key={model}>
                <button type="button" className={model === value ? 'on' : undefined} onClick={() => pick(model)}>
                  <ModelThumb model={model} />
                  <span>{model}</span>
                </button>
              </li>
            ))}
            {matches.length === 0 && <li className="empty">no match</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
