import { useState } from 'react'
import { GuestSession } from '../net/guestSession'
import { HostSession } from '../net/hostSession'
import type { Session } from '../net/session'
import { createTrysteroTransport } from '../net/trysteroTransport'
import { DebugGrid } from './debug/DebugGrid'
import { EndgamePreview } from './debug/EndgamePreview'
import { MeetingPreview } from './debug/MeetingPreview'
import { MinigameGallery } from './debug/MinigameGallery'
import { GameScreen } from './screens/GameScreen'
import { Home } from './screens/Home'
import { invitedCode, inviteUrl, isAutoJoin, rememberCode } from './common/invite'
import { isLocalHost } from './debug/isLocalHost'
import { loadPlayerName, loadPlayerToken } from './common/storage'

const debugParams = isLocalHost(location.hostname) ? new URLSearchParams(location.search) : new URLSearchParams()
const debugPlayers = Number(debugParams.get('debug'))
const debugMinigame = debugParams.get('minigame')
const debugMeeting = debugParams.get('meeting')
const debugEndgame = debugParams.get('endgame')

interface Game {
  session: Session
  code: string
}

const joinGame = (code: string, name: string): Game => {
  // A reload then takes the player straight back to their place.
  history.replaceState(null, '', inviteUrl(code))
  return { code, session: new GuestSession(createTrysteroTransport(code), name, loadPlayerToken()) }
}

const joinInvitedGame = () => {
  const code = invitedCode()
  if (!code || !isAutoJoin() || debugPlayers) return null
  return joinGame(code, loadPlayerName())
}

export const App = () => {
  const [game, setGame] = useState<Game | null>(joinInvitedGame)

  if (debugMinigame !== null) return <MinigameGallery name={debugMinigame} />
  if (debugMeeting !== null) return <MeetingPreview name={debugMeeting} />
  if (debugEndgame !== null) return <EndgamePreview name={debugEndgame} />
  if (debugPlayers) return <DebugGrid count={Math.min(Math.max(debugPlayers, 1), 4)} />

  if (!game) {
    return (
      <Home
        onCreate={(name, code) => setGame({ code, session: new HostSession(createTrysteroTransport(code), name) })}
        onJoin={(name, code) => setGame(joinGame(code, name))}
      />
    )
  }

  const quit = () => {
    game.session.leave()
    rememberCode(game.code)
    setGame(null)
  }

  return (
    <main className="fullscreen">
      <GameScreen session={game.session} code={game.code} active shareable onQuit={quit} />
    </main>
  )
}
