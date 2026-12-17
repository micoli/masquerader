import type { ReactNode } from 'react'

interface Props {
  title: string
  collapsed: boolean
  onToggle: () => void
  className?: string
  children: ReactNode
}

export const Pane = ({ title, collapsed, onToggle, className = '', children }: Props) => (
  <section className={`pane ${className} ${collapsed ? 'collapsed' : ''}`}>
    <button className="pane-head" aria-expanded={!collapsed} onClick={onToggle}>
      <span className="pane-arrow">{collapsed ? '▸' : '▾'}</span>
      <span className="pane-title">{title}</span>
    </button>
    {!collapsed && <div className="pane-body">{children}</div>}
  </section>
)
