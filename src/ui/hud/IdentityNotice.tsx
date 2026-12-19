import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { IdentityChange, Snapshot } from '../../shared/core/types'

const SHOWN_MS = 6000

interface Props {
  snapshot: Snapshot
}

export const IdentityNotice = ({ snapshot }: Props) => {
  const { t } = useI18n()
  const seen = useRef<number | null>(null)
  const [shown, setShown] = useState<IdentityChange[]>([])
  const { identityChanges } = snapshot

  useEffect(() => {
    const latest = Math.max(0, ...identityChanges.map((change) => change.id))
    const previous = seen.current
    seen.current = latest
    if (previous === null || latest < previous) return
    const fresh = identityChanges.filter((change) => change.id > previous)
    if (!fresh.length) return
    setShown((current) => [...current, ...fresh])
    const ids = new Set(fresh.map((change) => change.id))
    const timer = setTimeout(() => setShown((current) => current.filter((change) => !ids.has(change.id))), SHOWN_MS)
    return () => clearTimeout(timer)
  }, [identityChanges])

  if (!shown.length) return null

  return (
    <div className="identity-notice" role="status">
      {shown.map((change) => (
        <p key={change.id}>{change.kind === 'name' ? t.renamed(change.from, change.to) : t.restyled(change.from)}</p>
      ))}
    </div>
  )
}
