import { useI18n } from '../../i18n/language'
import { Confetti } from './Confetti'

interface Props {
  onHome: () => void
}

// The only way out of the tutorial once both lessons are done: back to the home screen.
export const TutorialFinale = ({ onHome }: Props) => {
  const { t } = useI18n()
  const { finale } = t.tutorial

  return (
    <>
      <div className="tutorial-veil" />
      <Confetti />
      <div className="tutorial-finale" role="dialog" aria-modal="true" aria-label={finale.title}>
        <h2>{finale.title}</h2>
        <p>{finale.text}</p>
        <ol>
          {finale.steps.map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong> {step.text}
            </li>
          ))}
        </ol>
        <button className="primary" autoFocus onClick={onHome}>
          {finale.home}
        </button>
      </div>
    </>
  )
}
