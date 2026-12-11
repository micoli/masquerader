import type { ReactNode } from 'react'

export const InLobbyPanel = ({ children }: { children: ReactNode }) => (
  <div className="lobby-panel">
    <div className="lobby-tab-panel">{children}</div>
  </div>
)
