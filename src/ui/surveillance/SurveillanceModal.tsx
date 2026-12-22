import { useEffect, useRef, useState } from 'react'
import { getBindings } from '../../game/bindingStore'
import { commandOf } from '../../game/keybindings'
import { SurveillanceRenderer } from '../../game/surveillanceRenderer'
import { isTyping } from '../../game/typing'
import type { Session } from '../../net/session'
import type { Building } from '../../shared/building/building'
import { SurveillanceWindow } from './SurveillanceWindow'

interface Props {
  session: Session
  building: Building
  active: boolean
  scrambled: boolean
  trueColours: boolean
  // The camera watched last time.
  initial: number | null
  onWatch: (camera: number) => void
  onClose: () => void
}

export const SurveillanceModal = ({ session, building, active, scrambled, trueColours, initial, onWatch, onClose }: Props) => {
  const { cameras } = building
  const [position, setPosition] = useState(() =>
    Math.max(
      0,
      cameras.findIndex((camera) => camera.index === initial),
    ),
  )
  const containerRef = useRef<HTMLDivElement>(null)
  const camera = cameras[position % cameras.length]!
  const step = (by: number) => setPosition((current) => (current + by + cameras.length) % cameras.length)
  const stepRef = useRef(step)
  stepRef.current = step
  const watchRef = useRef(onWatch)
  watchRef.current = onWatch

  useEffect(() => {
    const renderer = new SurveillanceRenderer(containerRef.current!)
    const unsubscribe = session.subscribe((next) => next.snapshot && renderer.update(next.snapshot))
    return () => {
      unsubscribe()
      renderer.dispose()
      session.act({ kind: 'watch', camera: null })
    }
  }, [session])

  useEffect(() => {
    session.act({ kind: 'watch', camera: camera.index })
    watchRef.current(camera.index)
  }, [session, camera.index])

  useEffect(() => {
    if (!active) return
    const press = (event: KeyboardEvent) => {
      if (event.repeat || isTyping(event.target)) return
      const command = commandOf(getBindings(), event.code)
      if (command !== 'left' && command !== 'right') return
      event.preventDefault()
      stepRef.current(command === 'left' ? -1 : 1)
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [active])

  return (
    <SurveillanceWindow
      universe={building.universe}
      room={camera.room}
      position={position + 1}
      count={cameras.length}
      onStep={step}
      onClose={onClose}
      scrambled={scrambled}
      trueColours={trueColours}
    >
      <div className="surveillance-feed" ref={containerRef} />
    </SurveillanceWindow>
  )
}
