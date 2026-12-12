import { useEffect, useRef } from 'react'
import { HELP_PAGES } from '../../i18n/help/pages'
import { useI18n } from '../../i18n/language'
import { HelpContents } from './HelpContents'
import { useHelpSections } from './useHelpSections'

export const HelpDialog = ({ onClose }: { onClose: () => void }) => {
  const { language, t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const article = useRef<HTMLElement>(null)
  const Page = HELP_PAGES[language]
  const { sections, active, show } = useHelpSections(article, Page)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="help-dialog"
      aria-label={t.help}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <header>
        <h2>{t.help}</h2>
        <button className="help-close" aria-label={t.close} title={t.close} onClick={onClose}>
          ✕
        </button>
      </header>
      <HelpContents sections={sections} active={active} onShow={show} />
      <article ref={article} tabIndex={0}>
        <Page />
      </article>
    </dialog>
  )
}
