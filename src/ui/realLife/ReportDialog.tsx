import { useI18n } from '../../i18n/language'
import type { RealAction } from '../../shared/realLife/types'
import { ConfirmDialog } from '../common/ConfirmDialog'

interface Props {
  name: string
  onAct: (action: RealAction) => void
}

export const ReportDialog = ({ name, onAct }: Props) => {
  const { t } = useI18n()

  return (
    <ConfirmDialog
      message={t.real.confirmReport(name)}
      action={t.real.report}
      onConfirm={() => onAct({ kind: 'report' })}
      onCancel={() => onAct({ kind: 'leaveBody' })}
    />
  )
}
