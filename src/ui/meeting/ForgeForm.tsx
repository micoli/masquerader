import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerInfo } from '../../shared/core/types'

interface Props {
  roster: PlayerInfo[]
  selfId: string
  onForge: (author: string, about: string) => void
}

export const ForgeForm = ({ roster, selfId, onForge }: Props) => {
  const { t } = useI18n()
  const living = roster.filter((p) => !p.dead && !p.waiting)
  const [author, setAuthor] = useState('')
  const [about, setAbout] = useState('')
  const authors = living.filter((p) => p.id !== selfId)

  return (
    <form
      className="forge-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (author && about && author !== about) onForge(author, about)
      }}
    >
      <strong>
        <i className="ready-dot" aria-hidden /> {t.forgeTitle}
      </strong>
      <label>
        {t.forgeAuthor}
        <select value={author} onChange={(event) => setAuthor(event.target.value)}>
          <option value="" />
          {authors.map((player) => (
            <option key={player.id} value={player.id}>
              {player.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.forgeAbout}
        <select value={about} onChange={(event) => setAbout(event.target.value)}>
          <option value="" />
          {living.map((player) => (
            <option key={player.id} value={player.id}>
              {player.name}
            </option>
          ))}
        </select>
      </label>
      <button disabled={!author || !about || author === about}>{t.roles.falseWitness.action}</button>
    </form>
  )
}
