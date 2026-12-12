import { useEffect, useRef } from 'react'
import { useI18n } from '../../i18n/language'

interface Props {
  sections: HTMLHeadingElement[]
  active: number
  onShow: (index: number) => void
}

export const HelpContents = ({ sections, active, onShow }: Props) => {
  const { t } = useI18n()
  const nav = useRef<HTMLElement>(null)

  useEffect(() => {
    nav.current?.children[active]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [active])

  return (
    <nav ref={nav} className="help-contents" aria-label={t.helpContents}>
      {sections.map((section, index) => (
        <button key={index} aria-current={index === active || undefined} onClick={() => onShow(index)}>
          {section.textContent}
        </button>
      ))}
    </nav>
  )
}
