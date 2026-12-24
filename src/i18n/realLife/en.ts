import type { RealLifeMessages } from './fr'

export const enRealLife: RealLifeMessages = {
  create: 'Real-life game',
  createNote: 'In a real house, with the boards of QR codes.',
  loading: 'Loading the real-life mode…',
  loadFailed: 'The real-life mode could not be loaded. Check the connection, then try again.',
  lobby: 'Real-life game',
  playerCount: (count: number, max: number) => `${count} players out of ${max}`,
  host: 'host',
  away: 'away',
  remove: 'Remove',
  confirmRemove: (name: string) => `Remove ${name} from the game?`,
  keepAwake: 'The game runs on this phone: keep the screen on and this page open, or it stops for everyone.',
  settings: 'Settings',
  scatterSeconds: 'Scatter (s)',
  boilerSeconds: 'Boiler (s)',
  playing: 'The round is being played.',
}
