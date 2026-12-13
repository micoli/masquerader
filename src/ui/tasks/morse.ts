export const CODE_LENGTH = 3

export type Pulse = '.' | '-'

// Every digit is five signals long.
const DIGITS = ['-----', '.----', '..---', '...--', '....-', '.....', '-....', '--...', '---..', '----.']

export const encode = (digit: number): Pulse[] => [...DIGITS[digit]!] as Pulse[]

export const CODE_DIGITS = [1, 3, 5, 7, 9]

export const randomCode = (random: () => number = Math.random) =>
  Array.from({ length: CODE_LENGTH }, () => CODE_DIGITS[Math.floor(random() * CODE_DIGITS.length)]!)
