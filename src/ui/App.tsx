import { useState } from 'react'
import { GuestSession } from '../net/guestSession'
import { HostSession } from '../net/hostSession'
import type { Session } from '../net/session'
import type { Transport } from '../net/transport'
import { createTrysteroTransport } from '../net/trysteroTransport'
import { VoiceChat } from './audio/voiceChat'
import { DebugGrid } from './debug/DebugGrid'
import { EndgamePreview } from './debug/EndgamePreview'
import { MeetingPreview } from './debug/MeetingPreview'
import { MinigameGallery } from './debug/MinigameGallery'
import { GameScreen } from './screens/GameScreen'
import { Home } from './screens/Home'
import { invitedCode, inviteUrl, isAutoJoin, rejoinToken, rejoinUrl, rememberCode } from './common/invite'
import { isLocalHost } from './debug/isLocalHost'
import { loadPlayerName, loadPlayerToken, savePlayerToken } from './common/storage'

const debugParams = isLocalHost(location.hostname) ? new URLSearchParams(location.search) : new URLSearchParams()
const debugPlayers = Number(debugParams.get('debug'))
const debugMinigame = debugParams.get('minigame')
const debugMeeting = debugParams.get('meeting')
const debugEndgame = debugParams.get('endgame')

interface Game {
  session: Session
  voice: VoiceChat | undefined
  code: string
  rejoin?: string
}

const voiceOf = (transport: Transport) => (transport.media ? new VoiceChat(transport.media) : undefined)

const hostGame = (code: string, name: string): Game => {
  const transport = createTrysteroTransport(code)
  return { code, session: new HostSession(transport, name), voice: voiceOf(transport) }
}

const joinGame = (code: string, name: string): Game => {
  // A reload then takes the player straight back to their place.
  history.replaceState(null, '', inviteUrl(code))
  const transport = createTrysteroTransport(code)
  const token = loadPlayerToken(code)
  return {
    code,
    session: new GuestSession(transport, name, token),
    voice: voiceOf(transport),
    rejoin: rejoinUrl(code, token),
  }
}

const joinInvitedGame = () => {
  const code = invitedCode()
  if (!code || !isAutoJoin() || debugPlayers) return null
  const claimed = rejoinToken()
  if (claimed) savePlayerToken(code, claimed)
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
        onCreate={(name, code) => setGame(hostGame(code, name))}
        onJoin={(name, code) => setGame(joinGame(code, name))}
      />
    )
  }

  const quit = () => {
    game.voice?.dispose()
    game.session.leave()
    rememberCode(game.code)
    setGame(null)
  }

  return (
    <main className="fullscreen">
      <GameScreen
        session={game.session}
        voice={game.voice}
        code={game.code}
        rejoin={game.rejoin}
        active
        shareable
        onQuit={quit}
      />
    </main>
  )
}
