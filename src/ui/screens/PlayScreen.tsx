import { type ComponentProps, lazy, Suspense, useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { asRealSession, isRealState } from '../../net/gameModes'
import { GameScreen } from './GameScreen'

const RealGameScreen = lazy(() => import('../realLife/RealGameScreen').then((module) => ({ default: module.RealGameScreen })))

interface Props extends ComponentProps<typeof GameScreen> {
  // Known at once by whoever creates the game; a guest learns it from the first snapshot.
  realLife: boolean
}

export const PlayScreen = ({ realLife, ...props }: Props) => {
  const { t } = useI18n()
  const { session, code, rejoin, onQuit } = props
  const [real, setReal] = useState(realLife)

  useEffect(() => {
    setReal(realLife)
    const stop = session.subscribe((state) => {
      if (!state.snapshot) return
      setReal(isRealState(state))
      stop()
    })
    return stop
  }, [session, realLife])

  if (!real) return <GameScreen {...props} />

  return (
    <Suspense fallback={<p className="notice">{t.real.loading}</p>}>
      <RealGameScreen session={asRealSession(session)} code={code} rejoin={rejoin} onQuit={onQuit} />
    </Suspense>
  )
}
