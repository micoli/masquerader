import { type FormEvent, type PointerEvent, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { UNIVERSES, type Universe } from '../../shared/building/buildingSchema'
import type { LessonId } from '../../shared/tutorial/lesson'
import { CODE_LENGTH, invitedCode } from '../common/invite'
import { loadPlayerName, savePlayerName } from '../common/storage'
import { isLocalHost } from '../debug/isLocalHost'
import { HelpButton } from '../help/HelpButton'
import { LanguageSwitch } from '../menu/LanguageSwitch'
import { TutorialSection } from '../tutorial/TutorialSection'
import { isTutorialHidden, loadDoneLessons, setTutorialHidden } from '../tutorial/tutorialProgress'
import { BlurFocusText } from './BlurFocusText'
import { HomeGameSection } from './HomeGameSection'
import { HomePlayerSection } from './HomePlayerSection'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

const followPointer = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) => {
  currentTarget.style.setProperty('--pointer-x', `${clientX / currentTarget.clientWidth}`)
  currentTarget.style.setProperty('--pointer-y', `${clientY / currentTarget.clientHeight}`)
}

const centerPointer = ({ currentTarget }: PointerEvent<HTMLElement>) => {
  currentTarget.style.removeProperty('--pointer-x')
  currentTarget.style.removeProperty('--pointer-y')
}

const createCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(CODE_LENGTH)))
    .map((byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length])
    .join('')

const drawUniverse = () => UNIVERSES[Math.floor(Math.random() * UNIVERSES.length)]

interface Props {
  universe?: Universe
  onCreate: (name: string, code: string) => void
  // Without a place, the device hosts the game and nobody plays on it.
  onCreateReal: (name: string, code: string, seatless: boolean) => void
  onJoin: (name: string, code: string) => void
  onTutorial: (lesson: LessonId) => void
}

export const Home = ({ universe: forced, onCreate, onCreateReal, onJoin, onTutorial }: Props) => {
  const { t } = useI18n()
  const [drawn] = useState(drawUniverse)
  const universe = forced ?? drawn
  const [name, setName] = useState(loadPlayerName)
  const [code, setCode] = useState(() => invitedCode() ?? '')
  const [hidden, setHidden] = useState(isTutorialHidden)
  const playerName = name.trim() || loadPlayerName()

  const rename = (value: string) => {
    setName(value)
    savePlayerName(value)
  }

  const hideTutorial = (hide: boolean) => {
    setTutorialHidden(hide)
    setHidden(hide)
  }

  const join = (event: FormEvent) => {
    event.preventDefault()
    if (code.length !== CODE_LENGTH) return
    onJoin(playerName, code)
  }

  return (
    <main className="home" data-universe={universe} onPointerMove={followPointer} onPointerLeave={centerPointer}>
      <HelpButton />
      <LanguageSwitch />
      <header className="hero">
        <h1>
          <img src={`${import.meta.env.BASE_URL}title.png`} alt={t.title} />
        </h1>
        <BlurFocusText text={t.home[universe].tagline} />
      </header>
      <HomePlayerSection name={name} onRename={rename} />
      <HomeGameSection
        universe={universe}
        code={code}
        onCode={setCode}
        onCreate={() => onCreate(playerName, createCode())}
        onCreateReal={(seatless) => onCreateReal(playerName, createCode(), seatless)}
        onJoin={join}
      />
      {hidden ? (
        <button className="link-button" onClick={() => hideTutorial(false)}>
          {t.tutorial.show}
        </button>
      ) : (
        <TutorialSection done={loadDoneLessons()} onStart={onTutorial} onHide={() => hideTutorial(true)} />
      )}
      {isLocalHost(location.hostname) && <a href="?debug=3">{t.debugMode}</a>}
    </main>
  )
}
