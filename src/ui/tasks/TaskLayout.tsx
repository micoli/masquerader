import type { ReactNode } from 'react'

interface Props {
  hint?: ReactNode
  status?: ReactNode
  children: ReactNode
}

export const TaskLayout = ({ hint, status, children }: Props) => (
  <>
    {hint && <p className="manor-hint">{hint}</p>}
    <div className="task-board">{children}</div>
    <div className="task-status" role="status">
      {status}
    </div>
  </>
)
