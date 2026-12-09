import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { toWorld } from '../../game/input'
import type { Point } from '../../shared/core/types'

const DEAD_ZONE = 0.2
const centre = { x: 0, y: 0 }

export const TouchPad = ({ onChange }: { onChange: (direction: Point) => void }) => {
  const [knob, setKnob] = useState<Point>(centre)
  const changeRef = useRef(onChange)
  changeRef.current = onChange

  // A meeting removes the pad while it is held: the character must not keep walking afterwards.
  useEffect(() => () => changeRef.current(centre), [])

  const push = ({ currentTarget, clientX, clientY, buttons }: PointerEvent<HTMLDivElement>) => {
    if (!buttons) return
    const { left, top, width, height } = currentTarget.getBoundingClientRect()
    const x = ((clientX - left) / width) * 2 - 1
    const y = ((clientY - top) / height) * 2 - 1
    const length = Math.max(1, Math.hypot(x, y))
    setKnob({ x: x / length, y: y / length })
    onChange(Math.hypot(x, y) < DEAD_ZONE ? centre : toWorld(x / length, -y / length))
  }

  const release = () => {
    setKnob(centre)
    onChange(centre)
  }

  return (
    <div
      className="touch-pad"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        push(event)
      }}
      onPointerMove={push}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <i style={{ left: `${50 + knob.x * 32}%`, top: `${50 + knob.y * 32}%` }} />
    </div>
  )
}
