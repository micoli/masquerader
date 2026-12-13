import { box, recoloured } from '../kit.ts'
import { move, rotate } from '../mesh.ts'
import { band, EYES, eyeHoles, FACE } from './face.ts'

export const domino = () => [
  ...band(),
  ...recoloured(
    'colour',
    [-1, 1].map((side) => box(side * 0.135, FACE + 0.01, EYES - 0.02, 0.04, 0.02, 0.06, 'white', [1, 0.6])),
  ),
  ...eyeHoles(),
]

const snout = () => move(rotate(box(0, 0, 0, 0.055, 0.06, 0.17, 'white', [0.25, 0.25]), 105, 'X'), 0, FACE, 0.605)

export const venetian = () => [
  ...recoloured('colour', [box(0, FACE, 0.53, 0.26, 0.02, 0.24, 'white'), snout()]),
  box(0, FACE - 0.006, 0.765, 0.27, 0.022, 0.018, 'gold'),
  box(0, FACE - 0.011, 0.56, 0.08, 0.01, 0.012, 'red'),
  ...eyeHoles(),
]

const feather = (angle: number, length: number) =>
  move(rotate(box(0, 0, 0, 0.03, 0.012, length, 'white', [0.4, 1]), angle, 'Y'), 0.1, FACE + 0.01, EYES + 0.02)

export const feathered = () => [...band(), ...recoloured('tint', [feather(-15, 0.2), feather(-35, 0.16), feather(5, 0.15)]), ...eyeHoles()]

export const cat = () => [
  ...band(0.25, 0.09),
  ...recoloured(
    'colour',
    [-1, 1].map((side) => box(side * 0.085, FACE, EYES + 0.04, 0.07, 0.02, 0.07, 'white', [0.1, 1])),
  ),
  ...eyeHoles(),
]
