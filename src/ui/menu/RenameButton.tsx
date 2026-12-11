import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n/language'
import { RenameDialog } from './RenameDialog'

interface Props {
  name: string
  onRename: (name: string) => void
  children: ReactNode
}

export const RenameButton = ({ name, onRename, children }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" className="rename-button" title={t.changeNickname} onClick={() => setOpen(true)}>
        {children}
        <span className="pencil" aria-hidden>
          ✏️
        </span>
      </button>
      {open && <RenameDialog current={name} onRename={onRename} onClose={() => setOpen(false)} />}
    </>
  )
}
