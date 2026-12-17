import type { Point } from '../shared/core/types'
import { getBindings } from './bindingStore'

const pressed = new Set<string>()
const ignored = new Set<string>()

const TEXT_INPUTS = new Set(['text', 'search'])

const isTextField = (target: EventTarget | null) => target instanceof HTMLInputElement && TEXT_INPUTS.has(target.type)

const isSliderArrow = ({ target, code }: KeyboardEvent) =>
  target instanceof HTMLInputElement && target.type === 'range' && code.startsWith('Arrow')

window.addEventListener('keydown', (event) => {
  if (!event.code || isTextField(event.target) || isSliderArrow(event)) return
  pressed.add(event.code)
})
window.addEventListener('keyup', (event) => {
  pressed.delete(event.code)
  ignored.delete(event.code)
})
window.addEventListener('blur', () => {
  pressed.clear()
  ignored.clear()
})

// Keys held at this moment stop counting until they are released.
export const ignoreHeldKeys = () => pressed.forEach((key) => ignored.add(key))

const isDown = (key: string) => pressed.has(key) && !ignored.has(key)

const axis = (negative: string[], positive: string[]): number => Number(positive.some(isDown)) - Number(negative.some(isDown))

// The isometric camera shows the manor rotated by 45°.
export const toWorld = (right: number, up: number): Point => ({
  x: (right - up) * Math.SQRT1_2,
  y: (-right - up) * Math.SQRT1_2,
})

// Physical key codes, so WASD also covers ZQSD on AZERTY layouts.
export const readKeyboard = (): Point => {
  const { left, right, down, up } = getBindings()
  return toWorld(axis(left, right), axis(down, up))
}
