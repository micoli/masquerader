import type { Universe } from '../building/buildingSchema'
import type { TaskKind } from '../core/types'

export type Difficulty = 1 | 2 | 3

interface KindRules {
  difficulty: Difficulty
  visual?: true
  decorative?: true
  universes: Universe[]
}

export const TASK_KINDS: Record<TaskKind, KindRules> = {
  swipe: { difficulty: 1, universes: ['historical', 'science-fiction'] },
  keypad: { difficulty: 1, universes: ['historical', 'science-fiction', 'horror'] },
  transfer: { difficulty: 1, universes: ['historical', 'horror'] },
  delivery: { difficulty: 1, universes: ['historical'] },
  books: { difficulty: 1, universes: ['historical', 'horror'] },
  codex: { difficulty: 1, universes: ['historical', 'horror'] },
  candelabra: { difficulty: 1, visual: true, decorative: true, universes: ['historical', 'horror'] },
  wires: { difficulty: 2, universes: ['historical', 'horror'] },
  targets: { difficulty: 2, universes: ['historical', 'horror'] },
  masks: { difficulty: 2, universes: ['historical'] },
  piano: { difficulty: 2, visual: true, universes: ['historical', 'horror'] },
  champagne: { difficulty: 2, visual: true, universes: ['historical'] },
  morse: { difficulty: 2, universes: ['historical', 'science-fiction', 'horror'] },
  rings: { difficulty: 2, universes: ['historical', 'science-fiction', 'horror'] },
  vials: { difficulty: 2, universes: ['historical', 'science-fiction', 'horror'] },
  mice: { difficulty: 3, universes: ['historical', 'horror'] },
  cups: { difficulty: 3, universes: ['historical', 'horror'] },
  oscilloscope: { difficulty: 3, universes: ['science-fiction'] },
  laser: { difficulty: 3, universes: ['science-fiction'] },
  robot: { difficulty: 3, universes: ['science-fiction'] },
  levers: { difficulty: 3, universes: ['historical', 'science-fiction', 'horror'] },
}

export const difficultyOf = (kind: TaskKind): Difficulty => TASK_KINDS[kind].difficulty

export const isVisual = (kind: TaskKind): boolean => !!TASK_KINDS[kind].visual

export const isDecorative = (kind: TaskKind): boolean => !!TASK_KINDS[kind].decorative

export const isFitFor = (kind: TaskKind, universe: Universe): boolean => TASK_KINDS[kind].universes.includes(universe)
