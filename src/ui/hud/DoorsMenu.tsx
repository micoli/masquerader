import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { SabotageButton } from './SabotageButton'

interface Props {
  rooms: string[]
  disabled: boolean
  cooldown: number
  onClose: (room: string) => void
}

export const DoorsMenu = ({ rooms, disabled, cooldown, onClose }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (disabled) setOpen(false)
  }, [disabled])

  return (
    <>
      <SabotageButton
        kind="doors"
        label={t.sabotageDoors}
        cooldown={cooldown}
        disabled={disabled}
        expanded={open}
        onClick={() => setOpen(!open)}
      />
      {open && (
        <div className="doors-menu">
          {rooms.map((room) => (
            <button
              key={room}
              onClick={() => {
                onClose(room)
                setOpen(false)
              }}
            >
              {t.rooms[room] ?? room}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
