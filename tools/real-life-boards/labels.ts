export const LABELS = {
  en: {
    badges: 'Badges',
    stations: 'Station codes',
    station: 'Station',
    room: 'Room',
    ghost: 'GHOST',
    emergency: 'EMERGENCY BUTTON',
    emergencyHint: 'Meeting point',
    boilerA: 'BOILER A',
    boilerB: 'BOILER B',
    boilerHint: 'Repair: two players, codes A and B',
    communications: 'COMMUNICATIONS',
    communicationsHint: 'Repair',
  },
  fr: {
    badges: 'Badges',
    stations: 'Codes de station',
    station: 'Station',
    room: 'Pièce',
    ghost: 'FANTÔME',
    emergency: 'BOUTON D’URGENCE',
    emergencyHint: 'Point de réunion',
    boilerA: 'CHAUDIÈRE A',
    boilerB: 'CHAUDIÈRE B',
    boilerHint: 'Réparation : deux joueurs, codes A et B',
    communications: 'COMMUNICATIONS',
    communicationsHint: 'Réparation',
  },
} as const

export type Language = keyof typeof LABELS
export type Labels = (typeof LABELS)[Language]

export const isLanguage = (value: string): value is Language => value in LABELS
