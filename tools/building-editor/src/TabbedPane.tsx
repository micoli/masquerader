import type { ReactNode } from 'react'

interface Tab {
  id: string
  title: string
  className?: string
  content: ReactNode
}

interface Props {
  tabs: Tab[]
  active: string
  collapsed: boolean
  onSelect: (id: string) => void
  onToggle: () => void
}

export const TabbedPane = ({ tabs, active, collapsed, onSelect, onToggle }: Props) => {
  const current = tabs.find(({ id }) => id === active) ?? tabs[0]

  return (
    <section className={`pane ${collapsed ? 'collapsed' : ''}`}>
      <div className="pane-head pane-tabs" role="tablist">
        <button className="pane-arrow" aria-label="Toggle pane" aria-expanded={!collapsed} onClick={onToggle}>
          {collapsed ? '▸' : '▾'}
        </button>
        {tabs.map(({ id, title, className = '' }) => (
          <button
            key={id}
            role="tab"
            className={`pane-tab ${className}`}
            aria-selected={id === current?.id}
            onClick={() => {
              onSelect(id)
              if (collapsed) onToggle()
            }}
          >
            {title}
          </button>
        ))}
      </div>
      {!collapsed && (
        <div className="pane-body" role="tabpanel">
          {current?.content}
        </div>
      )}
    </section>
  )
}
