import { useI18n } from '../../i18n/language'
import type { RealLifeMessages } from '../../i18n/realLife/fr'
import type { ScanAnswer } from '../../shared/realLife/types'
import type { ScanStatus } from './useScan'

interface Props {
  status: ScanStatus
}

// Their effect shows by itself.
const SILENT: ScanAnswer['kind'][] = ['opened', 'body', 'rang']

const answerText = (t: RealLifeMessages, answer: ScanAnswer): string => {
  if (answer.kind === 'badge') return answer.taken ? t.badgeTaken(answer.number) : t.badgeBound(answer.number)
  if (answer.kind === 'killed') return t.killed
  if (answer.kind === 'poisoned') return t.poisoned
  if (answer.kind === 'used') return t.used
  if (answer.kind === 'repairing') return t.repairing
  if (answer.kind === 'repaired') return t.repaired
  if (answer.kind !== 'code') return t.scanNothing
  const { code } = answer
  if (code.family === 'badge') return t.scanBadge(code.number)
  return code.number ? t.scanStation(code.number) : t.stationMarks[code.mark]
}

export const ScanMessage = ({ status }: Props) => {
  const { t } = useI18n()

  if (status === 'idle') return null
  if (status === 'waiting') return <p className="real-toast">{t.real.scanWaiting}</p>
  if (status !== 'offline' && SILENT.includes(status.kind)) return null
  if (status === 'offline') return <p className="real-toast offline">{t.real.scanOffline}</p>
  return <p className="real-toast">{answerText(t.real, status)}</p>
}
