import { useEffect, useState } from 'react'
import { getBindings } from '../../game/bindingStore'
import { commandOf } from '../../game/keybindings'
import { isTyping } from '../../game/typing'
import { useI18n } from '../../i18n/language'
import type { Action, Snapshot } from '../../shared/core/types'
import { SPECS } from '../../shared/roles/roles'
import { CommandKey } from '../keys/CommandKey'
import { RoleIcon } from '../roles/RoleIcon'
import { PowerPicker } from './PowerPicker'

interface Props {
  snapshot: Snapshot
  active: boolean
  onAct: (action: Action) => void
}

export const PowerButton = ({ snapshot, active, onAct }: Props) => {
  const { t } = useI18n()
  const { special, actions } = snapshot
  const power = actions.power
  const [picking, setPicking] = useState(false)
  const spec = special ? SPECS[special] : null
  const usable = !!power?.ready && spec?.rhythm !== 'passive'
  const aim = spec?.aim

  const trigger = () => {
    if (!usable) return
    if (aim === 'player' || aim === 'room') return setPicking(true)
    onAct({ kind: 'power' })
  }

  useEffect(() => {
    if (!active) return
    const press = (event: KeyboardEvent) => {
      if (event.repeat || isTyping(event.target)) return
      if (commandOf(getBindings(), event.code) === 'power') trigger()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  })

  useEffect(() => {
    if (!usable) setPicking(false)
  }, [usable])

  if (!special || !power || !spec) return null

  if (spec.rhythm === 'passive') {
    const status =
      special === 'firefighter' && power.active !== null
        ? t.powerHolding(Math.ceil(power.active))
        : special === 'gambler' && power.tally !== null
          ? t.betWins(power.tally)
          : null
    return status ? <span className="power-status">{status}</span> : null
  }

  const note =
    power.cooldown > 0
      ? `${power.cooldown}s`
      : power.wait === 'meeting'
        ? t.powerAfterMeeting
        : power.wait === 'round'
          ? t.powerSpent
          : spec.aim === 'near' && !power.target
            ? t.powerNoTarget
            : null

  return (
    <>
      <button className="power-button" disabled={!usable} onClick={trigger}>
        <RoleIcon glyph={special} size={18} /> {t.roles[special].action} <CommandKey command="power" />
        {note && <small> {note}</small>}
      </button>
      {special === 'forger' && power.active !== null && <span className="power-status">{t.powerDisguised(power.active)}</span>}
      {picking && (aim === 'player' || aim === 'room') && (
        <PowerPicker
          snapshot={snapshot}
          kind={aim}
          onClose={() => setPicking(false)}
          onPick={(choice) => {
            setPicking(false)
            onAct(aim === 'player' ? { kind: 'power', target: choice } : { kind: 'power', room: choice })
          }}
        />
      )}
    </>
  )
}
