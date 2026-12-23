import { useEffect } from 'react'
import { getBindings } from '../../game/bindingStore'
import { commandOf } from '../../game/keybindings'
import { isTyping } from '../../game/typing'
import { useI18n } from '../../i18n/language'
import type { Action, Snapshot } from '../../shared/core/types'
import { CommandKey } from '../keys/CommandKey'
import { PowerButton } from './PowerButton'

interface Props {
  snapshot: Snapshot
  active: boolean
  onAct: (action: Action) => void
  onUse: () => void
}

export const ActionButtons = ({ snapshot, active, onAct, onUse }: Props) => {
  const { t } = useI18n()
  const { actions, role, special, alive, phase, vent, spectating } = snapshot

  useEffect(() => {
    if (!active) return
    const press = (event: KeyboardEvent) => {
      if (event.repeat || isTyping(event.target)) return
      const command = commandOf(getBindings(), event.code)
      if (command === 'kill' || command === 'report' || command === 'vent') return onAct({ kind: command })
      if (command !== 'use') return
      if (actions.free) return void onAct({ kind: 'free', on: true })
      // Space, when bound, would otherwise click the focused button or scroll the page.
      event.preventDefault()
      if (actions.seal) return onAct({ kind: 'seal' })
      if (actions.pulse) return onAct({ kind: 'pulse' })
      if (actions.use || actions.repair || actions.screen) return onUse()
      onAct({ kind: 'emergency' })
    }
    const release = (event: KeyboardEvent) => {
      if (commandOf(getBindings(), event.code) === 'use') onAct({ kind: 'free', on: false })
    }
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    return () => {
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
    }
  }, [active, actions.use, actions.repair, actions.screen, actions.seal, actions.pulse, actions.free, onAct, onUse])

  if (spectating || (phase !== 'playing' && phase !== 'lobby')) return null

  const use = (
    <button className="primary" disabled={!actions.use && !actions.repair && !actions.screen} onClick={onUse}>
      {actions.repair ? t.repair : !actions.use && actions.screen ? t.watch : t.use} <CommandKey command="use" />
    </button>
  )

  if (!alive || (phase === 'lobby' && role !== 'impostor')) {
    return (
      <div className="actions">
        {use}
        {alive && <PowerButton snapshot={snapshot} active={active} onAct={onAct} />}
      </div>
    )
  }

  if (vent) {
    return (
      <div className="actions">
        {vent.exits.map((exit) => (
          <button key={exit.id} onClick={() => onAct({ kind: 'crawl', to: exit.id })}>
            → {t.rooms[exit.room] ?? exit.room}
          </button>
        ))}
        <button className="primary" onClick={() => onAct({ kind: 'vent' })}>
          {t.leaveVent} <CommandKey command="vent" />
        </button>
      </div>
    )
  }

  return (
    <div className="actions">
      {use}
      {actions.free && (
        <button
          className="primary"
          onPointerDown={() => onAct({ kind: 'free', on: true })}
          onPointerUp={() => onAct({ kind: 'free', on: false })}
          onPointerLeave={() => onAct({ kind: 'free', on: false })}
        >
          {t.free} <CommandKey command="use" />
        </button>
      )}
      {actions.seal && (
        <button className="primary" onClick={() => onAct({ kind: 'seal' })}>
          {t.seal} <CommandKey command="use" />
        </button>
      )}
      {actions.pulse && (
        <button className="primary" onClick={() => onAct({ kind: 'pulse' })}>
          {t.pulse} <CommandKey command="use" />
        </button>
      )}
      <PowerButton snapshot={snapshot} active={active} onAct={onAct} />
      {actions.vent && (
        <button onClick={() => onAct({ kind: 'vent' })}>
          {t.vent} <CommandKey command="vent" />
        </button>
      )}
      {actions.emergency && (
        <button onClick={() => onAct({ kind: 'emergency' })}>
          {t.emergency} <CommandKey command="use" />
        </button>
      )}
      {phase === 'playing' && (
        <button disabled={!actions.report} onClick={() => onAct({ kind: 'report' })}>
          {t.report} <CommandKey command="report" />
        </button>
      )}
      {role === 'impostor' && phase === 'playing' && (
        <button className="primary" disabled={!actions.kill} onClick={() => onAct({ kind: 'kill' })}>
          {special === 'poisoner' ? t.roles.poisoner.action : t.kill} <CommandKey command="kill" />
          {actions.killCooldown > 0 && ` ${actions.killCooldown}s`}
        </button>
      )}
    </div>
  )
}
