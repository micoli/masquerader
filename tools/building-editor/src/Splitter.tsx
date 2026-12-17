import type { PointerEvent } from 'react'

interface Props {
  axis: 'x' | 'y'
  value: number
  min: number
  max: number
  grow?: 1 | -1
  area?: string
  onChange: (value: number) => void
}

export const Splitter = ({ axis, value, min, max, grow = 1, area, onChange }: Props) => {
  const start = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.currentTarget
    const origin = axis === 'x' ? event.clientX : event.clientY
    const initial = value
    target.setPointerCapture(event.pointerId)
    const move = (moved: globalThis.PointerEvent) => {
      const delta = (axis === 'x' ? moved.clientX : moved.clientY) - origin
      onChange(Math.round(Math.min(max, Math.max(min, initial + grow * delta))))
    }
    const stop = () => {
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerup', stop)
      target.removeEventListener('pointercancel', stop)
    }
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerup', stop)
    target.addEventListener('pointercancel', stop)
  }

  return <div className={`splitter ${axis}`} style={area ? { gridArea: area } : undefined} role="separator" onPointerDown={start} />
}
