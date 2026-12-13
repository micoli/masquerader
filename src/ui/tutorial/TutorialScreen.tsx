import { useEffect, useRef, useState } from 'react'
import { reportTutorialCompleted } from '../../monitoring/tutorialUsage'
import { TutorialSession } from '../../net/tutorialSession'
import type { LessonId } from '../../shared/tutorial/lesson'
import { loadDress, loadPlayerName } from '../common/storage'
import { GameScreen } from '../screens/GameScreen'
import { TutorialDone } from './TutorialDone'
import { TutorialPanel } from './TutorialPanel'
import { markLessonDone, nextLesson } from './tutorialProgress'
import { useTutorialView } from './useTutorialView'

interface Props {
  lesson: LessonId
  onLesson: (lesson: LessonId) => void
  onHome: () => void
}

interface Playing {
  session: TutorialSession
  onHome: () => void
  onLesson: (lesson: LessonId) => void
}

const Lesson = ({ session, onHome, onLesson }: Playing) => {
  const view = useTutorialView(session)
  const counted = useRef(false)
  const [next, setNext] = useState<LessonId | null>(null)

  useEffect(() => {
    if (!view.complete || counted.current) return
    counted.current = true
    if (markLessonDone(session.lesson)) reportTutorialCompleted()
    setNext(nextLesson(session.lesson))
  }, [view.complete, session.lesson])

  return (
    <main className="fullscreen">
      <GameScreen session={session} code="" active goal={view.goal} onQuit={onHome} />
      {view.complete ? (
        <TutorialDone next={next} onNext={() => next && onLesson(next)} onReplay={() => onLesson(session.lesson)} onHome={onHome} />
      ) : (
        <TutorialPanel view={view} onLeave={onHome} />
      )}
    </main>
  )
}

// A lesson played alone against bots on this device: nothing is shared and nothing is saved.
export const TutorialScreen = ({ lesson, onLesson, onHome }: Props) => {
  const [session, setSession] = useState<TutorialSession | null>(null)

  useEffect(() => {
    const created = new TutorialSession(lesson, loadPlayerName(), loadDress())
    setSession(created)
    return () => {
      void created.leave()
      setSession(null)
    }
  }, [lesson])

  if (!session) return null

  return <Lesson key={session.lesson} session={session} onHome={onHome} onLesson={onLesson} />
}
