import type { TaskKind } from '../core/types'

export type Difficulty = 1 | 2 | 3

interface KindRules {
  difficulty: Difficulty
  visual?: true
  decorative?: true
}

export const TASK_KINDS: Record<TaskKind, KindRules> = {
  swipe: { difficulty: 1 },
  keypad: { difficulty: 1 },
  transfer: { difficulty: 1 },
  delivery: { difficulty: 1 },
  books: { difficulty: 1 },
  codex: { difficulty: 1 },
  candelabra: { difficulty: 1, visual: true, decorative: true },
  wires: { difficulty: 2 },
  targets: { difficulty: 2 },
  masks: { difficulty: 2 },
  piano: { difficulty: 2, visual: true },
  champagne: { difficulty: 2, visual: true },
  morse: { difficulty: 2 },
  rings: { difficulty: 2 },
  vials: { difficulty: 2 },
  mice: { difficulty: 3 },
  cups: { difficulty: 3 },
  oscilloscope: { difficulty: 3 },
  laser: { difficulty: 3 },
  robot: { difficulty: 3 },
  levers: { difficulty: 3 },
}

export const difficultyOf = (kind: TaskKind): Difficulty => TASK_KINDS[kind].difficulty

export const isVisual = (kind: TaskKind): boolean => !!TASK_KINDS[kind].visual

export const isDecorative = (kind: TaskKind): boolean => !!TASK_KINDS[kind].decorative
