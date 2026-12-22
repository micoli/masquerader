const TEXT_INPUTS = new Set(['text', 'search'])

// A key pressed while writing belongs to the text, not to the game.
export const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLTextAreaElement || (target instanceof HTMLInputElement && TEXT_INPUTS.has(target.type))
