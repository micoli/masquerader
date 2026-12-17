import type { Messages } from '../../i18n/fr'
import type { TaskKind } from '../../shared/core/types'

export const taskHint = (t: Messages, kind: TaskKind): string | undefined => {
  const hints: Partial<Record<TaskKind, string>> = {
    wires: t.wiresHint,
    swipe: t.swipeHint,
    targets: t.targetsHint,
    transfer: t.stayStill,
    mice: t.miceHint,
    cups: t.cupsHint,
    piano: t.pianoHint,
    champagne: t.champagneHint,
    masks: t.masksHint,
    candelabra: t.candelabraHint,
    oscilloscope: t.oscilloscopeHint,
    books: t.booksHint,
    laser: t.laserHint,
    rings: t.ringsHint,
    morse: t.morseHint,
    vials: t.vialsHint,
    codex: t.codexHint,
    robot: t.robotHint,
    levers: t.leversHint,
  }
  return hints[kind]
}
