import { useEffect, useState } from 'react'
import { GuestSession } from '../../net/guestSession'
import { HostSession } from '../../net/hostSession'
import { LocalHub } from '../../net/localHub'
import type { Session } from '../../net/session'
import { ForcedRole } from './ForcedRole'
import { GameScreen } from '../screens/GameScreen'

const createGame = (count: number) => {
  const hub = new LocalHub()
  const host = new HostSession(hub.connect('host'), { name: 'P1', token: 'host-token' })
  const guests = Array.from(
    { length: count - 1 },
    (_, i) => new GuestSession(hub.connect(`guest-${i}`), { name: `P${i + 2}`, token: `token-${i}` }),
  )
  // Ids the host session gives to the players, in joining order.
  const ids = ['host', ...guests.map((_, i) => `player-${i + 1}`)]
  return { host, ids, sessions: [host, ...guests] as Session[] }
}

export const DebugGrid = ({ count }: { count: number }) => {
  const [game, setGame] = useState<ReturnType<typeof createGame> | null>(null)
  const [active, setActive] = useState(0)
  const [revealAll, setRevealAll] = useState(false)

  useEffect(() => {
    const next = createGame(count)
    setGame(next)
    return () => next.sessions.forEach((session) => session.leave())
  }, [count])

  useEffect(() => {
    const select = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return
      const index = Number(event.code.replace(/^(Digit|Numpad)/, '')) - 1
      if (index >= 0 && index < count) setActive(index)
    }
    window.addEventListener('keydown', select)
    return () => window.removeEventListener('keydown', select)
  }, [count])

  useEffect(() => {
    if (game) game.host.world.revealAll = revealAll
  }, [game, revealAll])

  if (!game) return null

  return (
    <main className="debug">
      <div className="toolbar">
        <label>
          <input type="checkbox" checked={revealAll} onChange={(e) => setRevealAll(e.target.checked)} />
          Reveal all
        </label>
        {game.ids.map((id, index) => (
          <ForcedRole key={id} label={`P${index + 1}`} id={id} roles={game.host.world.forcedRoles} />
        ))}
      </div>
      <div className="grid">
        {game.sessions.map((session, index) => (
          <GameScreen
            key={index}
            session={session}
            code="DEBUG"
            active={index === active}
            onFocus={() => setActive(index)}
          />
        ))}
      </div>
    </main>
  )
}
