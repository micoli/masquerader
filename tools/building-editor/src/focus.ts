import type { Tool } from './tools'

export type Layer = 'rooms' | 'furniture' | 'stations' | 'vents' | 'sabotage' | 'spawn'

const FADED = 0.22

const FOCUS: Partial<Record<Tool, Layer>> = {
  room: 'rooms',
  corridor: 'rooms',
  door: 'rooms',
  furniture: 'furniture',
  station: 'stations',
  vent: 'vents',
  sabotage: 'sabotage',
  screen: 'stations',
  camera: 'stations',
  spawn: 'spawn',
}

// Items of the layer the active tool edits stay opaque; the others fade.
export const alphaOf = (tool: Tool, layer: Layer): number => {
  const focus = FOCUS[tool]
  return !focus || focus === layer ? 1 : FADED
}
