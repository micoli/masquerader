import type { Snapshot } from '../shared/core/types'
import type { RealSnapshot } from '../shared/realLife/types'

const isOver = (phase: RealSnapshot['phase']): phase is 'lobby' | 'ended' => phase === 'lobby' || phase === 'ended'

// A real-life game counted with the same records as the 3D ones, which tell no more than how it went.
export const usageOf = ({ phase, roster, settings, successor }: RealSnapshot): Snapshot =>
  ({
    phase: isOver(phase) ? phase : 'playing',
    building: 'real-life',
    roster: roster.map(({ id, waiting }) => ({ id, waiting, bot: false })),
    settings: { ...settings, botDifficulty: 'none' },
    successor,
    winner: null,
    summary: null,
  }) as unknown as Snapshot
