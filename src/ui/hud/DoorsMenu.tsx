import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'

interface Props {
  rooms: string[]
  disabled: boolean
  onClose: (room: string) => void
}

export const DoorsMenu = ({ rooms, disabled, onClose }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (disabled) setOpen(false)
  }, [disabled])

  return (
    <>
      <button disabled={disabled} aria-expanded={open} onClick={() => setOpen(!open)}>
        {t.sabotageDoors}
      </button>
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
