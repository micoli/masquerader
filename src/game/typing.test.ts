import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { isTyping } from './typing'

class TextArea {}
class Input {
  constructor(readonly type: string) {}
}

describe('isTyping', () => {
  beforeAll(() => {
    vi.stubGlobal('HTMLTextAreaElement', TextArea)
    vi.stubGlobal('HTMLInputElement', Input)
  })
  afterAll(() => {
    vi.unstubAllGlobals()
  })

  const typingIn = (target: object) => isTyping(target as EventTarget)

  it('leaves the keys to a text field', () => {
    expect(typingIn(new TextArea())).toBe(true)
    expect(typingIn(new Input('text'))).toBe(true)
  })

  it('keeps the keys for the game elsewhere', () => {
    expect(typingIn(new Input('checkbox'))).toBe(false)
    expect(isTyping(null)).toBe(false)
  })
})
