import { useState } from 'react'
import { type Bus, busVolume, setBusVolume } from '../audio/engine/audioBus'

export const BusVolume = ({ bus, label }: { bus: Bus; label: string }) => {
  const [volume, setVolume] = useState(() => busVolume(bus))

  const change = (next: number) => {
    setBusVolume(bus, next)
    setVolume(next)
  }

  return (
    <label className="voice-volume">
      {label}
      <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(event) => change(Number(event.target.value))} />
    </label>
  )
}
