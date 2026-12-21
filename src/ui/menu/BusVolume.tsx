import { useState, useSyncExternalStore } from 'react'
import { useI18n } from '../../i18n/language'
import { type Bus, busVolume, isBusEnabled, onBusChange, setBusEnabled, setBusVolume } from '../audio/engine/audioBus'

export const BusVolume = ({ bus, label }: { bus: Bus; label: string }) => {
  const { t } = useI18n()
  const [volume, setVolume] = useState(() => busVolume(bus))
  const enabled = useSyncExternalStore(onBusChange, () => isBusEnabled(bus))

  const change = (next: number) => {
    setBusVolume(bus, next)
    setVolume(next)
  }

  const toggle = (next: boolean) => {
    setBusEnabled(bus, next)
  }

  return (
    <div className="voice-volume">
      {label}
      <div className="bus-volume-row">
        <input
          type="checkbox"
          role="switch"
          checked={enabled}
          aria-label={t.busEnabled(label)}
          onChange={(event) => toggle(event.target.checked)}
        />
        <input
          type="range"
          aria-label={label}
          min={0}
          max={1}
          step={0.05}
          value={volume}
          disabled={!enabled}
          onChange={(event) => change(Number(event.target.value))}
        />
      </div>
    </div>
  )
}
