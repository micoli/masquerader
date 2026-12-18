import { type ReactNode, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { OutfitAccessDialog } from '../outfit/OutfitAccessDialog'
import type { OutfitAccess } from '../outfit/OutfitButton'
import { type ColourChoice, RenameDialog } from './RenameDialog'

interface Props {
  name: string
  colour?: ColourChoice
  outfit?: OutfitAccess
  onRename: (name: string) => void
  children: ReactNode
}

export const RenameButton = ({ name, colour, outfit, onRename, children }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [dressing, setDressing] = useState(false)

  return (
    <>
      <button type="button" className="rename-button" title={t.changeNickname} onClick={() => setOpen(true)}>
        {children}
        <span className="pencil" aria-hidden>
          ✏️
        </span>
      </button>
      {open && (
        <RenameDialog
          current={name}
          colour={colour}
          onRename={onRename}
          onOutfit={outfit && (() => setDressing(true))}
          onClose={() => setOpen(false)}
        />
      )}
      {dressing && outfit && <OutfitAccessDialog {...outfit} onClose={() => setDressing(false)} />}
    </>
  )
}
