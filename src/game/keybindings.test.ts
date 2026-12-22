import { describe, expect, it } from 'vitest'
import { bind, commandOf, DEFAULT_BINDINGS, keyLabel, parseBindings } from './keybindings'

describe('keybindings', () => {
  it('falls back to the defaults for missing or broken saves', () => {
    expect(parseBindings(null)).toEqual(DEFAULT_BINDINGS)
    expect(parseBindings('not json')).toEqual(DEFAULT_BINDINGS)
    expect(parseBindings('{"kill":["KeyK"],"vent":42}')).toEqual({ ...DEFAULT_BINDINGS, kill: ['KeyK', ''] })
  })

  it('does not give a command added since the save a key already chosen for another', () => {
    const bindings = parseBindings('{"use":["KeyT",""]}')
    expect(bindings.use).toEqual(['KeyT', ''])
    expect(bindings.followNext).toEqual(['', ''])
    expect(bindings.followPrevious).toEqual(['KeyQ', ''])
  })

  it('never keeps Escape', () => {
    expect(parseBindings('{"use":["Escape","KeyE"]}').use).toEqual(['', 'KeyE'])
    expect(bind(DEFAULT_BINDINGS, 'use', 0, 'Escape')).toBe(DEFAULT_BINDINGS)
  })

  it('takes a key away from the command that had it', () => {
    const bindings = bind(DEFAULT_BINDINGS, 'kill', 1, 'KeyW')
    expect(bindings.kill).toEqual(['KeyF', 'KeyW'])
    expect(bindings.up).toEqual(['', 'ArrowUp'])
    expect(commandOf(bindings, 'KeyW')).toBe('kill')
  })

  it('clears a slot', () => {
    expect(bind(DEFAULT_BINDINGS, 'up', 1, '').up).toEqual(['KeyW', ''])
    expect(commandOf(bind(DEFAULT_BINDINGS, 'up', 1, ''), 'ArrowUp')).toBeUndefined()
    expect(commandOf(DEFAULT_BINDINGS, '')).toBeUndefined()
  })

  it('labels keys as printed on the keyboard', () => {
    expect(keyLabel('KeyW')).toBe('W')
    expect(keyLabel('KeyW', new Map([['KeyW', 'z']]))).toBe('Z')
    expect(keyLabel('ArrowLeft')).toBe('←')
    expect(keyLabel('Digit3')).toBe('3')
  })
})
