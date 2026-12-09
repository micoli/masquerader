import type { Point } from '../shared/core/types'

const pressed = new Set<string>()

const isTextField = (target: EventTarget | null) => target instanceof HTMLInputElement && target.type === 'text'

window.addEventListener('keydown', (event) => {
  if (!isTextField(event.target)) pressed.add(event.code)
})
window.addEventListener('keyup', (event) => pressed.delete(event.code))
window.addEventListener('blur', () => pressed.clear())

const axis = (negative: string[], positive: string[]): number =>
  Number(positive.some((key) => pressed.has(key))) - Number(negative.some((key) => pressed.has(key)))

// The isometric camera shows the manor rotated by 45°.
export const toWorld = (right: number, up: number): Point => ({
  x: (right - up) * Math.SQRT1_2,
  y: (-right - up) * Math.SQRT1_2,
})

// Physical key codes, so WASD also covers ZQSD on AZERTY layouts.
export const readKeyboard = (): Point =>
  toWorld(axis(['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight']), axis(['KeyS', 'ArrowDown'], ['KeyW', 'ArrowUp']))
