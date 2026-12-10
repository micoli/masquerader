import type { TaskKind } from '../../shared/core/types'
import { TASK_ICONS } from './taskIcons'

export const TaskIcon = ({ kind }: { kind: TaskKind }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {TASK_ICONS[kind].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)
