import { useEffect, useRef, useState } from 'react'
import { reportTutorialCompleted } from '../../monitoring/tutorialUsage'
import type { TutorialSession } from '../../net/tutorialSession'
import type { LessonId } from '../../shared/tutorial/lesson'
import { GameScreen } from '../screens/GameScreen'
import { duringMeeting } from './duringMeeting'
import { TutorialDone } from './TutorialDone'
import { TutorialPanel } from './TutorialPanel'
import { finishLesson } from './tutorialProgress'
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

  useEffect(() => {
    if (!view.complete || counted.current) return
    counted.current = true
    const { all, next: following } = finishLesson(session.lesson)
    if (all) reportTutorialCompleted()
    setNext(following)
  }, [view.complete, session.lesson])

  return (
    <main className="fullscreen" data-tutorial-meeting={duringMeeting(view) || undefined}>
      <GameScreen session={session} code="" active goal={view.goal} onQuit={onHome} />
      {view.complete ? (
        <TutorialDone next={next} onNext={() => next && onLesson(next)} onReplay={() => onLesson(session.lesson)} onHome={onHome} />
      ) : (
        <TutorialPanel view={view} onLeave={onHome} />
      )}
    </main>
  )
}
