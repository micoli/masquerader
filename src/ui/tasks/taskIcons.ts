import type { TaskKind } from '../../shared/core/types'

// Stroked paths on a 24×24 grid; a lone "h.01" segment draws a dot with the round caps.
export const TASK_ICONS: Record<TaskKind, string[]> = {
  wires: ['M3 6h4c5 0 5 12 10 12h4', 'M3 18h4c5 0 5-12 10-12h4'],
  swipe: ['M3 6h18v12H3z', 'M3 10h18', 'M7 14h4'],
  keypad: ['M5 3h14v18H5z', 'M9 8h.01', 'M12 8h.01', 'M15 8h.01', 'M9 12h.01', 'M12 12h.01', 'M15 12h.01', 'M12 16h.01'],
  targets: [
    'M12 7v11',
    'M12 10C10 4 4 4 4 8s5 5 8 3',
    'M12 10c2-6 8-6 8-2s-5 5-8 3',
    'M12 13c-2 1-6 3-5 6s4 0 5-3',
    'M12 13c2 1 6 3 5 6s-4 0-5-3',
  ],
  transfer: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z', 'M17 7l2-2'],
  delivery: ['M3 17h18', 'M5 17a7 7 0 0 1 14 0', 'M12 10V7', 'M10 7h4'],
  mice: ['M4 17c0-5 4-9 9-9s7 3 7 6c0 2-2 3-4 3z', 'M4 17c-1 2 0 4 3 4', 'M14 8a2 2 0 1 1 3 1', 'M17 13h.01'],
  cups: ['M1 19l2-9h4l2 9z', 'M15 19l2-9h4l2 9z', 'M12 18h.01'],
  piano: ['M3 5h18v14H3z', 'M7.5 12v7', 'M12 5v14', 'M16.5 12v7', 'M6 5v7h3V5', 'M15 5v7h3V5'],
  champagne: ['M9 3h6v5a3 3 0 0 1-6 0z', 'M12 11v8', 'M9 21h6', 'M11 5h.01', 'M13 6.5h.01'],
  candelabra: ['M12 12v9', 'M8 21h8', 'M5 8v1a7 3 0 0 0 14 0V8', 'M5 5h.01', 'M12 4h.01', 'M19 5h.01', 'M12 7v5'],
  oscilloscope: ['M3 5h18v14H3z', 'M5 12c2-6 3-6 5 0s3 6 5 0 2-3 4-2'],
  books: ['M3 20h18', 'M5 20V8h4v12', 'M10 20V4h4v16', 'M15 20V10h4v10'],
  laser: ['M2 17h6', 'M8 17l7-10', 'M15 7h6', 'M13 5l4 4'],
  levers: ['M6 4v16', 'M12 4v16', 'M18 4v16', 'M6 8h.01', 'M12 15h.01', 'M18 11h.01'],
  robot: ['M7 8h10v9H7z', 'M12 8V4', 'M10 12h.01', 'M14 12h.01', 'M9 20v-3', 'M15 20v-3'],
  codex: ['M4 6h16v12H4z', 'M9 6v12', 'M15 6v12', 'M6.5 12h.01', 'M12 12h.01', 'M17.5 12h.01'],
  vials: ['M8 3h8', 'M9 3v13a3 3 0 0 0 6 0V3', 'M9 12h6'],
  morse: ['M3 12h.01', 'M7 12h.01', 'M11 12h6', 'M20 12h.01', 'M3 17h6', 'M13 17h.01'],
  rings: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10z', 'M12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2z'],
  masks: ['M3 9c3-2 6-2 9 0c3-2 6-2 9 0c0 5-3 7-5 7s-3-2-4-2s-2 2-4 2s-5-2-5-7z', 'M7 11h2', 'M15 11h2'],
}
