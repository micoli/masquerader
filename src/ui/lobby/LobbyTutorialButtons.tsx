import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { LESSONS, type LessonId } from '../../shared/tutorial/lesson'
import { isTutorialHidden, setTutorialHidden } from '../tutorial/tutorialProgress'

interface Props {
  onStart: (lesson: LessonId) => void
}

export const LobbyTutorialButtons = ({ onStart }: Props) => {
  const { t } = useI18n()
  const [hidden, setHidden] = useState(isTutorialHidden)

  const toggle = (next: boolean) => {
    setTutorialHidden(next)
    setHidden(next)
  }

  if (hidden) {
    return (
      <div className="lobby-tutorial">
        <button className="link-button" onClick={() => toggle(false)}>
          {t.tutorial.show}
        </button>
      </div>
    )
  }

  return (
    <div className="lobby-tutorial">
      <small className="setting-note">
        {t.tutorial.lobbyHint}{' '}
        <button className="link-button" onClick={() => toggle(true)}>
          {t.tutorial.hide}
        </button>
      </small>
      <div className="lobby-tutorial-buttons">
        {LESSONS.map((lesson) => (
          <button key={lesson} onClick={() => onStart(lesson)}>
            {t.tutorial.lessons[lesson]?.title}
          </button>
        ))}
      </div>
    </div>
  )
}
