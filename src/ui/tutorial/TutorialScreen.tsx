import { useEffect, useState } from 'react'
import { TutorialSession } from '../../net/tutorialSession'
import type { LessonId } from '../../shared/tutorial/lesson'
import { loadDress, loadPlayerName } from '../common/storage'
import { TutorialLesson } from './TutorialLesson'

interface Props {
  lesson: LessonId
  onLesson: (lesson: LessonId) => void
  onHome: () => void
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

  return <TutorialLesson key={session.lesson} session={session} onHome={onHome} onLesson={onLesson} />
}
