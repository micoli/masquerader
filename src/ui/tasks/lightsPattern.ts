export type Lights = boolean[]

const draw = (count: number, random: () => number): Lights => Array.from({ length: count }, () => random() < 0.5)

export const sameLights = (a: Lights, b: Lights) => a.every((on, index) => on === b[index])

// The pattern lights at least one bulb, and the panel never starts already solved.
export const drawLightsPuzzle = (count: number, random: () => number) => {
  let pattern = draw(count, random)
  while (!pattern.some(Boolean)) pattern = draw(count, random)
  let panel = draw(count, random)
  while (sameLights(panel, pattern)) panel = draw(count, random)
  return { pattern, panel }
}
