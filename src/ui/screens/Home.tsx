import { type FormEvent, type PointerEvent, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { CODE_LENGTH, invitedCode } from '../common/invite'
import { loadPlayerName, savePlayerName } from '../common/storage'
import { isLocalHost } from '../debug/isLocalHost'
import { HelpButton } from '../help/HelpButton'
import { LanguageSwitch } from '../menu/LanguageSwitch'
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

interface Props {
  onCreate: (name: string, code: string) => void
  onJoin: (name: string, code: string) => void
}

export const Home = ({ onCreate, onJoin }: Props) => {
  const { t } = useI18n()
  const [name, setName] = useState(loadPlayerName)
  const [code, setCode] = useState(() => invitedCode() ?? '')
  const playerName = name.trim() || loadPlayerName()

  const rename = (value: string) => {
    setName(value)
    savePlayerName(value)
  }

  const join = (event: FormEvent) => {
    event.preventDefault()
    if (code.length !== CODE_LENGTH) return
    onJoin(playerName, code)
  }

  return (
    <main className="home" onPointerMove={followPointer} onPointerLeave={centerPointer}>
      <HelpButton />
      <LanguageSwitch />
      <header className="hero">
        <h1>
          <img src={`${import.meta.env.BASE_URL}title.png`} alt={t.title} />
        </h1>
        <BlurFocusText text={t.tagline} />
      </header>
      <HomePlayerSection name={name} onRename={rename} />
      <HomeGameSection code={code} onCode={setCode} onCreate={() => onCreate(playerName, createCode())} onJoin={join} />
      {isLocalHost(location.hostname) && <a href="?debug=3">{t.debugMode}</a>}
    </main>
  )
}
