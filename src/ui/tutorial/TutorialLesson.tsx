import { useEffect, useRef, useState } from 'react'
import { reportTutorialCompleted } from '../../monitoring/tutorialUsage'
import type { TutorialSession } from '../../net/tutorialSession'
import type { LessonId } from '../../shared/tutorial/lesson'
import { GameScreen } from '../screens/GameScreen'
import { duringMeeting } from './duringMeeting'
import { TutorialDone } from './TutorialDone'
import { TutorialFinale } from './TutorialFinale'
import { TutorialPanel } from './TutorialPanel'
import { finishLesson, markTutorialOffered, setTutorialHidden } from './tutorialProgress'
import { useTutorialView } from './useTutorialView'

interface Props {
  session: TutorialSession
  onHome: () => void
  onLesson: (lesson: LessonId) => void
}

export const TutorialLesson = ({ session, onHome, onLesson }: Props) => {
  const view = useTutorialView(session)
  const counted = useRef(false)
  const [next, setNext] = useState<LessonId | null>(null)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (!view.complete || counted.current) return
    counted.current = true
    const { all, next: following } = finishLesson(session.lesson)
    if (all) reportTutorialCompleted()
    setNext(following)
    setFinished(all)
  }, [view.complete, session.lesson])

  const stop = () => {
    setTutorialHidden(true)
    markTutorialOffered()
    onHome()
  }

  return (
    <main className="fullscreen" data-tutorial-meeting={duringMeeting(view) || undefined}>
      <GameScreen session={session} code="" active goal={view.goal} onQuit={onHome} />
      {view.complete && finished && <TutorialFinale onHome={onHome} />}
      {view.complete && next && (
        <TutorialDone onNext={() => onLesson(next)} onReplay={() => onLesson(session.lesson)} onHome={onHome} onStop={stop} />
      )}
      {!view.complete && <TutorialPanel view={view} onLeave={onHome} />}
    </main>
  )
}
