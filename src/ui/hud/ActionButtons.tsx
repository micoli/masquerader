import { useEffect } from 'react'
import { useI18n } from '../../i18n/language'
import type { Action, Snapshot } from '../../shared/core/types'

interface Props {
  snapshot: Snapshot
  active: boolean
  onAct: (action: Action) => void
  onUse: () => void
}

const KEYS: Record<string, 'kill' | 'report' | 'vent'> = { KeyF: 'kill', KeyR: 'report', KeyV: 'vent' }

export const ActionButtons = ({ snapshot, active, onAct, onUse }: Props) => {
  const { t } = useI18n()
  const { actions, role, alive, phase, vent, spectating } = snapshot

  useEffect(() => {
    if (!active) return
    const press = (event: KeyboardEvent) => {
      if (event.repeat || event.target instanceof HTMLInputElement) return
      const kind = KEYS[event.code]
      if (kind) return onAct({ kind })
      if (event.code !== 'Space') return
      // Space would otherwise click the focused button or scroll the page.
      event.preventDefault()
      if (actions.use || actions.repair) return onUse()
      onAct({ kind: 'emergency' })
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [active, actions.use, actions.repair, onAct, onUse])

  if (spectating || (phase !== 'playing' && phase !== 'lobby')) return null

  const use = (
    <button className="primary" disabled={!actions.use && !actions.repair} onClick={onUse}>
      {actions.repair ? t.repair : t.use} <kbd>{t.spaceKey}</kbd>
    </button>
  )

  if (!alive || (phase === 'lobby' && role !== 'impostor')) return <div className="actions">{use}</div>

  if (vent) {
    return (
      <div className="actions">
        {vent.exits.map((exit) => (
          <button key={exit.id} onClick={() => onAct({ kind: 'crawl', to: exit.id })}>
            → {t.rooms[exit.room] ?? exit.room}
          </button>
        ))}
        <button className="primary" onClick={() => onAct({ kind: 'vent' })}>
          {t.leaveVent} <kbd>V</kbd>
        </button>
      </div>
    )
  }

  return (
    <div className="actions">
      {use}
      {actions.vent && <button onClick={() => onAct({ kind: 'vent' })}>{t.vent} <kbd>V</kbd></button>}
      {actions.emergency && <button onClick={() => onAct({ kind: 'emergency' })}>{t.emergency} <kbd>{t.spaceKey}</kbd></button>}
      {phase === 'playing' && (
        <button disabled={!actions.report} onClick={() => onAct({ kind: 'report' })}>
          {t.report} <kbd>R</kbd>
        </button>
      )}
      {role === 'impostor' && phase === 'playing' && (
        <button className="primary" disabled={!actions.kill} onClick={() => onAct({ kind: 'kill' })}>
          {t.kill} <kbd>F</kbd>{actions.killCooldown > 0 && ` ${actions.killCooldown}s`}
        </button>
      )}
    </div>
  )
}
