import { type FormEvent, useEffect, useId, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { NAME_LENGTH } from '../../shared/core/config'
import { ColourPicker } from '../outfit/ColourPicker'

export interface ColourChoice {
  value: string | null
  taken: string[]
  onChange: (color: string | null) => void
}

interface Props {
  current: string
  colour?: ColourChoice
  onRename: (name: string) => void
  onOutfit?: () => void
  onClose: () => void
}

export const RenameDialog = ({ current, colour, onRename, onOutfit, onClose }: Props) => {
  const { t } = useI18n()
  const nameId = useId()
  const ref = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState(current)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (trimmed) onRename(trimmed)
    onClose()
  }

  return (
    <dialog
      ref={ref}
      className="invite-dialog"
      aria-label={t.changeNickname}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <form onSubmit={submit}>
        <label htmlFor={nameId}>{t.renameYourself}</label>
        <div className="inline-field">
          <input
            id={nameId}
            type="text"
            autoFocus
            placeholder={t.nickname}
            value={name}
            maxLength={NAME_LENGTH}
            onChange={(event) => setName(event.target.value)}
          />
          {onOutfit && (
            <button
              type="button"
              aria-label={t.myOutfit}
              title={t.myOutfit}
              onClick={() => {
                onClose()
                onOutfit()
              }}
            >
              🎭
            </button>
          )}
        </div>
        {colour && <ColourPicker color={colour.value} taken={colour.taken} onChange={colour.onChange} />}
        <div className="dialog-actions">
          <button type="submit" className="primary">
            {t.rename}
          </button>
          <button type="button" onClick={onClose}>
            {t.cancel}
          </button>
        </div>
      </form>
    </dialog>
  )
}
