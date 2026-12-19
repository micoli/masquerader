import type { Remark } from '../../shared/core/types'

export const ACCUSATION_ICON = '👁'

export const REMARK_ICONS: Partial<Record<Remark, string>> = {
  sawKill: ACCUSATION_ICON,
  sawVent: ACCUSATION_ICON,
  suspect: '?',
  looksSick: '☣',
  nearBody: '⌖',
  contradiction: '✗',
}
