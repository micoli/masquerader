import { NAME_LENGTH } from './config'

export const NAME_ADJECTIVES = [
  'Sly',
  'Silent',
  'Masked',
  'Crimson',
  'Velvet',
  'Golden',
  'Hidden',
  'Wily',
  'Lucky',
  'Dapper',
  'Shady',
  'Brazen',
]

export const NAME_NOUNS = ['Fox', 'Raven', 'Jester', 'Magpie', 'Heron', 'Cat', 'Owl', 'Mole', 'Lynx', 'Weasel', 'Swan', 'Crow']

const pick = <T>(items: readonly T[], random: () => number): T => items[Math.floor(random() * items.length)]

export const generatePlayerName = (random: () => number = Math.random): string =>
  `${pick(NAME_ADJECTIVES, random)} ${pick(NAME_NOUNS, random)}`.slice(0, NAME_LENGTH)
