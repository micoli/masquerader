export const LOBBY_TABS = ['players', 'outfit', 'game', 'preferences'] as const

export type LobbyTab = (typeof LOBBY_TABS)[number]
