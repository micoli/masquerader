import { box, recoloured } from '../kit.ts'

// Accessories are built in the space of the silhouettes before scaling: Z up, front on -Y, feet on z = 0.
export const FACE = -0.15
export const EYES = 0.645

export const eyeHoles = (z = EYES) => [-0.05, 0.05].map((x) => box(x, FACE - 0.011, z - 0.015, 0.045, 0.01, 0.03, 'black'))

export const band = (width = 0.24, height = 0.085) => recoloured('colour', [box(0, FACE, EYES - height / 2, width, 0.02, height, 'white')])
