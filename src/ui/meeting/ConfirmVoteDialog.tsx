import { useEffect, useRef } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerInfo } from '../../shared/core/types'
import { Portrait } from '../common/Portrait'

interface Props {
  player: PlayerInfo
  onConfirm: () => void
  onCancel: () => void
}

export const ConfirmVoteDialog = ({ player, onConfirm, onCancel }: Props) => {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="invite-dialog confirm-vote"
      aria-label={t.confirmVote}
      onClose={onCancel}
      onClick={(event) => event.target === event.currentTarget && onCancel()}
    >
      <div>
        <p>{t.confirmVote}</p>
        <Portrait outfit={player.outfit} color={player.color} />
        <strong className="card-player" style={{ textDecorationColor: player.color }}>
          {player.name}
        </strong>
        <button type="button" className="primary" onClick={onConfirm}>
          {t.vote}
        </button>
        <button type="button" onClick={onCancel}>
          {t.cancel}
        </button>
      </div>
    </dialog>
  )
}
