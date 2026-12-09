import type { Messages } from '../../i18n/fr'
import type { TaskKind } from '../../shared/core/types'

// A delivery is two separate gestures: pick the tray up, then put it down.
export const taskLabel = (t: Messages, kind: TaskKind, step: number): string => {
  if (kind !== 'delivery') return t.taskNames[kind]
  return step === 0 ? t.take : t.deliver
}
