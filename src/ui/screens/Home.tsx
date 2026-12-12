import { useState, type FormEvent, type PointerEvent } from 'react'
import { useI18n } from '../../i18n/language'
import { NAME_LENGTH } from '../../shared/core/config'
import { BlurFocusText } from './BlurFocusText'
import { HelpButton } from '../help/HelpButton'
import { CODE_LENGTH, invitedCode } from '../common/invite'
import { isLocalHost } from '../debug/isLocalHost'
import { LanguageSwitch } from '../menu/LanguageSwitch'
import { loadPlayerName, savePlayerName } from '../common/storage'
import { OutfitDialog } from '../outfit/OutfitDialog'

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
  const [dressing, setDressing] = useState(false)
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
      <input
        type="text"
        aria-label={t.nickname}
        placeholder={t.nickname}
        value={name}
        maxLength={NAME_LENGTH}
        onChange={(e) => rename(e.target.value)}
      />
      <button onClick={() => setDressing(true)}>🎭 {t.myOutfit}</button>
      {dressing && <OutfitDialog taken={[]} onClose={() => setDressing(false)} />}
      <button className="primary" onClick={() => onCreate(playerName, createCode())}>
        {t.createGame}
      </button>
      <span>{t.or}</span>
      <form onSubmit={join}>
        <input
          type="text"
          aria-label={t.gameCode}
          placeholder={t.code}
          autoComplete="off"
          value={code}
          maxLength={CODE_LENGTH}
          onChange={(e) => setCode(e.target.value.trim().toUpperCase())}
        />
        <button disabled={code.length !== CODE_LENGTH}>{t.join}</button>
      </form>
      {isLocalHost(location.hostname) && <a href="?debug=3">{t.debugMode}</a>}
    </main>
  )
}
