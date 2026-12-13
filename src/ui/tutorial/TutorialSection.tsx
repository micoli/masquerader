import { useI18n } from '../../i18n/language'
import { LESSONS, type LessonId } from '../../shared/tutorial/lesson'

interface Props {
  done: LessonId[]
  onStart: (lesson: LessonId) => void
  onHide: () => void
}

export const TutorialSection = ({ done, onStart, onHide }: Props) => {
  const { t } = useI18n()

  return (
    <section className="home-section home-tutorial" aria-label={t.tutorial.menu}>
      <h2>{t.tutorial.menu}</h2>
      <div className="home-cards">
        {LESSONS.map((lesson) => (
          <div className="home-card" key={lesson}>
            <h3>
              {t.tutorial.lessons[lesson]?.title}
              {done.includes(lesson) && <span className="lesson-done"> ✓ {t.tutorial.done}</span>}
            </h3>
            <button onClick={() => onStart(lesson)}>{t.tutorial.start}</button>
          </div>
        ))}
      </div>
      <button className="link-button" onClick={onHide}>
        {t.tutorial.hide}
      </button>
    </section>
  )
}
