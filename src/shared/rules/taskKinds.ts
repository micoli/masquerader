import type { Universe } from '../building/buildingSchema'
import type { TaskKind } from '../core/types'

export type Difficulty = 1 | 2 | 3

interface KindRules {
  difficulty: Difficulty
  visual?: true
  decorative?: true
  universes: Universe[]
  // Whether its station window can be played on a phone in a real house.
  realLife: boolean
}

export const TASK_KINDS: Record<TaskKind, KindRules> = {
  swipe: { difficulty: 1, universes: ['historical', 'science-fiction'], realLife: true },
  keypad: { difficulty: 1, universes: ['historical', 'science-fiction', 'horror'], realLife: true },
  transfer: { difficulty: 1, universes: ['historical', 'horror'], realLife: true },
  delivery: { difficulty: 1, universes: ['historical'], realLife: true },
  books: { difficulty: 1, universes: ['historical', 'horror'], realLife: true },
  codex: { difficulty: 1, universes: ['historical', 'horror'], realLife: true },
  candelabra: { difficulty: 1, visual: true, decorative: true, universes: ['historical', 'horror'], realLife: false },
  wires: { difficulty: 2, universes: ['historical', 'horror'], realLife: true },
  targets: { difficulty: 2, universes: ['historical', 'horror'], realLife: true },
  masks: { difficulty: 2, universes: ['historical'], realLife: true },
  piano: { difficulty: 2, visual: true, universes: ['historical', 'horror'], realLife: true },
  champagne: { difficulty: 2, visual: true, universes: ['historical'], realLife: true },
  morse: { difficulty: 2, universes: ['historical', 'science-fiction', 'horror'], realLife: true },
  rings: { difficulty: 2, universes: ['historical', 'science-fiction', 'horror'], realLife: true },
  vials: { difficulty: 2, universes: ['historical', 'science-fiction', 'horror'], realLife: true },
  mice: { difficulty: 3, universes: ['historical', 'horror'], realLife: true },
  cups: { difficulty: 3, universes: ['historical', 'horror'], realLife: true },
  oscilloscope: { difficulty: 3, universes: ['science-fiction'], realLife: true },
  laser: { difficulty: 3, universes: ['science-fiction'], realLife: true },
  robot: { difficulty: 3, universes: ['science-fiction'], realLife: true },
  levers: { difficulty: 3, universes: ['historical', 'science-fiction', 'horror'], realLife: true },
}

export const difficultyOf = (kind: TaskKind): Difficulty => TASK_KINDS[kind].difficulty

export const isVisual = (kind: TaskKind): boolean => !!TASK_KINDS[kind].visual

export const isDecorative = (kind: TaskKind): boolean => !!TASK_KINDS[kind].decorative

export const isFitFor = (kind: TaskKind, universe: Universe): boolean => TASK_KINDS[kind].universes.includes(universe)

// The tasks of every universe, since a real house belongs to none.
export const REAL_LIFE_KINDS = (Object.keys(TASK_KINDS) as TaskKind[]).filter((kind) => TASK_KINDS[kind].realLife)
