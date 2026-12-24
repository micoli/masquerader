import { NetOverlay, useNetDebug } from '@micoli/p2p-game'
import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/language'
import { watchSession } from '../monitoring/watchSession'
import { claimName } from '../net/claimName'
import { type GameMode, loadRealLife } from '../net/gameModes'
import { GameSession } from '../net/gameSession'
import type { Replica, Session, Transport } from '../net/session'
import { createTrysteroTransport, loadSavedGame, type SavedGame, savedGames } from '../net/session'
import type { Snapshot } from '../shared/core/types'
import { isRealSave, REAL_LIFE } from '../shared/realLife/types'
import type { LessonId } from '../shared/tutorial/lesson'
import { VoiceChat } from './audio/voiceChat'
import { savedGameCode } from './common/hostedGame'
import { invitedCode, inviteUrl, isAutoJoin, rejoinToken, rejoinUrl, rememberCode } from './common/invite'
import { forgetLastGame, saveLastGame } from './common/lastGame'
import { loadDress, loadPlayerName, loadPlayerToken, savePlayerToken } from './common/storage'
import { useWakeLock } from './common/useWakeLock'
import { DebugGrid } from './debug/DebugGrid'
import { debugParams } from './debug/debugParams'
import { Home } from './screens/Home'
import { PlayScreen } from './screens/PlayScreen'
import { ResumePrompt } from './screens/ResumePrompt'
import { TutorialScreen } from './tutorial/TutorialScreen'

// The real-life mode is not open to everyone yet.
const offersRealLife = new URLSearchParams(location.search).has('irl')

const debugPlayers = Number(debugParams.get('debug'))

interface Game {
  session: Session
  voice: VoiceChat | undefined
  code: string
  hosting: boolean
  realLife: boolean
  rejoin?: string
  unwatch: () => void
}

const namesOf = (snapshot: Snapshot) => Object.fromEntries(snapshot.roster.map((player) => [player.id, player.name]))

const voiceOf = (transport: Transport) => (transport.media ? new VoiceChat(transport.media) : undefined)

const play = (code: string, name: string, mode: 'host' | 'join' | SavedGame, kind: GameMode = '3d'): Game => {
  const transport = createTrysteroTransport(code)
  const token = loadPlayerToken(code)
  const arrival = { name, token, dress: loadDress() }
  const persist = (replica: Replica, selfId: string) => void savedGames.save(code, { replica, selfId, savedAt: Date.now() })
  const session =
    mode === 'join'
      ? GameSession.join(transport, arrival)
      : mode === 'host'
        ? GameSession.host(transport, arrival, persist, kind)
        : GameSession.resume(transport, arrival, mode, persist)
  const hosting = mode !== 'join'
  const unwatch = watchSession(session, hosting, typeof mode === 'object')
  const realLife = kind === REAL_LIFE || (typeof mode === 'object' && isRealSave(mode.replica.game))
  return { code, hosting, realLife, session, voice: voiceOf(transport), rejoin: rejoinUrl(code, token), unwatch }
}

const hostGame = (code: string, name: string, kind?: GameMode): Game => {
  void savedGames.clear(code)
  rememberCode(code)
  saveLastGame()
  return play(code, name, 'host', kind)
}

const joinGame = (code: string, name: string): Game => {
  // A reload then takes the player straight back to their place.
  history.replaceState(null, '', inviteUrl(code))
  saveLastGame()
  return play(code, name, 'join')
}

const joinTypedGame = (code: string, name: string): Game => {
  const game = joinGame(code, name)
  claimName(game.session, name)
  return game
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
  const { t } = useI18n()
  const netDebug = useNetDebug()
  const netLabels = { title: t.netOverlayTitle, none: t.netNone, direct: t.netDirect, relayed: t.netRelayed, hops: t.netHops }
  const [unavailable, setUnavailable] = useState(false)
  const [resumable, setResumable] = useState<SavedGame | null>(null)
  const [lesson, setLesson] = useState<LessonId | null>(null)
  useWakeLock(Boolean(game || lesson))
  // Bumped to play the same lesson again from the start.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (debugPlayers) return
    let current = true
    void savedGameCode(savedGames).then((code) => {
      if (current && code) setGame((existing) => existing ?? joinGame(code, loadPlayerName()))
    })
    return () => {
      current = false
    }
  }, [])

  useEffect(() => {
    setResumable(null)
    if (!game || game.hosting) return
    let current = true
    void loadSavedGame(savedGames, game.code).then((saved) => current && setResumable(saved))
    return () => {
      current = false
    }
  }, [game])

  // A lesson started from the lobby ends with the lobby.
  const lobbySession = game?.session
  useEffect(() => {
    if (!lesson || !lobbySession) return
    return lobbySession.subscribe((state) => {
      if (state.snapshot && state.snapshot.phase !== 'lobby') setLesson(null)
    })
  }, [lesson, lobbySession])

  if (debugPlayers) return <DebugGrid count={Math.min(Math.max(debugPlayers, 1), 4)} />

  const playLesson = (next: LessonId) => {
    setLesson(next)
    setAttempt((current) => current + 1)
  }
  const tutorial = lesson && <TutorialScreen key={attempt} lesson={lesson} onLesson={playLesson} onHome={() => setLesson(null)} />

  if (tutorial && !game) return tutorial

  // The mode is downloaded before the game exists, which it cannot do without.
  const withRealLife = (then: () => void) => {
    setUnavailable(false)
    loadRealLife().then(then, () => setUnavailable(true))
  }

  if (!game) {
    return (
      <>
        <Home
          onCreate={(name, code) => setGame(hostGame(code, name))}
          onJoin={(name, code) => setGame(joinTypedGame(code, name))}
          onCreateReal={offersRealLife ? (name, code) => withRealLife(() => setGame(hostGame(code, name, REAL_LIFE))) : undefined}
          onTutorial={setLesson}
        />
        {unavailable && <p className="notice">{t.real.loadFailed}</p>}
      </>
    )
  }

  const close = () => {
    game.unwatch()
    game.voice?.dispose()
    game.session.leave()
  }

  const quit = () => {
    close()
    forgetLastGame()
    rememberCode(game.code)
    setGame(null)
  }

  const restart = (saved: SavedGame) => {
    close()
    rememberCode(game.code)
    setGame(play(game.code, loadPlayerName(), saved))
  }

  const resume = (saved: SavedGame) => (isRealSave(saved.replica.game) ? withRealLife(() => restart(saved)) : restart(saved))

  const discard = () => {
    void savedGames.clear(game.code)
    setResumable(null)
  }

  return (
    <main className="fullscreen">
      <PlayScreen
        realLife={game.realLife}
        session={game.session}
        voice={game.voice}
        code={game.code}
        rejoin={game.rejoin}
        active={!lesson}
        shareable
        onTutorial={playLesson}
        onQuit={quit}
      />
      {tutorial && <div className="tutorial-overlay">{tutorial}</div>}
      {unavailable && <p className="notice">{t.real.loadFailed}</p>}
      {netDebug && <NetOverlay session={game.session} namesOf={namesOf} labels={netLabels} />}
      {resumable && !game.hosting && <ResumePrompt session={game.session} onResume={() => resume(resumable)} onDiscard={discard} />}
    </main>
  )
}
