import { useCallback, useEffect } from 'react'
import { getBindings } from '../../game/bindingStore'
import { commandOf } from '../../game/keybindings'
import { isTyping } from '../../game/typing'
import { useI18n } from '../../i18n/language'
import type { Action, PlayerInfo } from '../../shared/core/types'
import { neighbour } from '../../shared/rules/follow'
import { sortRoster } from '../common/sortRoster'
import { PlayerTag } from '../hud/PlayerTag'
import { CommandKey } from '../keys/CommandKey'
import './FollowBar.css'

interface Props {
  roster: PlayerInfo[]
  following: string | null
  active: boolean
  onAct: (action: Action) => void
}

export const FollowBar = ({ roster, following, active, onAct }: Props) => {
  const { t } = useI18n()
  const go = useCallback(
    (step: 1 | -1) => onAct({ kind: 'follow', target: neighbour(sortRoster(roster), following, step) }),
    [roster, following, onAct],
  )

  useEffect(() => {
    if (!active) return
    const press = (event: KeyboardEvent) => {
      if (event.repeat || isTyping(event.target)) return
      const command = commandOf(getBindings(), event.code)
      if (command === 'followPrevious') go(-1)
      if (command === 'followNext') go(1)
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [active, go])

  return (
    <div className="follow-bar">
      <button type="button" aria-label={t.commands.followPrevious} onClick={() => go(-1)}>
        ◀ <CommandKey command="followPrevious" />
      </button>
      <span aria-live="polite">{following ? <PlayerTag player={roster.find(({ id }) => id === following)} /> : t.follow}</span>
      <button type="button" aria-label={t.commands.followNext} onClick={() => go(1)}>
        <CommandKey command="followNext" /> ▶
      </button>
    </div>
  )
}
