import { box, recoloured } from '../kit.ts'

// The left glove only: the game mirrors it onto the right hand.
const HAND_X = 0.135
const WRIST = 0.3

export const short = () => recoloured('tint', [box(HAND_X, 0, 0.252, 0.074, 0.074, WRIST - 0.25, 'white')])

export const gauntlet = () => [
  ...recoloured('tint', [box(HAND_X, 0, 0.252, 0.074, 0.074, WRIST - 0.25, 'white')]),
  box(HAND_X, 0, WRIST - 0.005, 0.082, 0.082, 0.07, 'gold', [1.25, 1.25]),
]

export const opera = () => recoloured('tint', [box(HAND_X, 0, 0.252, 0.072, 0.072, 0.17, 'white')])
