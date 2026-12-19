import { useEffect, useRef } from 'react'
import { useI18n } from '../../i18n/language'
import type { Universe } from '../../shared/building/buildingSchema'
import type { Dress } from '../../shared/core/outfit'
import { saveDress } from '../common/storage'
import { OutfitEditor } from './OutfitEditor'

interface Props {
  universe?: Universe
  taken: string[]
  current?: string
  colourLocked?: boolean
  onDress?: (dress: Dress) => void
  onClose: () => void
}

export const OutfitDialog = ({ universe, taken, current, colourLocked, onDress, onClose }: Props) => {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  const wear = (dress: Dress) => {
    saveDress(dress)
    onDress?.(dress)
    onClose()
  }

  return (
    <dialog ref={ref} className="outfit-dialog" aria-label={t.outfit} onClose={onClose}>
      <h2>{t.outfit}</h2>
      <OutfitEditor
        universe={universe}
        taken={taken}
        current={current}
        colourLocked={colourLocked}
        confirm={{ onWear: wear, onCancel: onClose }}
      />
    </dialog>
  )
}
