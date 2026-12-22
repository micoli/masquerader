export const CUPS = 3
export const SWAPS = 5

const FIRST_SWAP_MS = 800
const LAST_SWAP_MS = 650
const STEPS = 12
const DEPTH_REM = 0.7
const GROWTH = 0.12

export interface Swap {
  index: number
  front: number
  back: number
}

export const swapDuration = (index: number) => FIRST_SWAP_MS + ((LAST_SWAP_MS - FIRST_SWAP_MS) * index) / (SWAPS - 1)

export const randomSwap = (index: number, random = Math.random): Swap => {
  const front = Math.floor(random() * CUPS)
  const back = (front + 1 + Math.floor(random() * (CUPS - 1))) % CUPS
  return { index, front, back }
}

export const applySwap = (slots: number[], { front, back }: Swap) =>
  slots.map((slot, cup) => (cup === front ? slots[back]! : cup === back ? slots[front]! : slot))

// Half a turn around the other cloche, ending at rest. Only transforms, so that the compositor can play it alone.
export const swapPath = (shift: number, side: 'front' | 'back'): { transform: string }[] =>
  Array.from({ length: STEPS + 1 }, (_, step) => {
    const progress = step / STEPS
    const arc = Math.sin(Math.PI * progress) * (side === 'front' ? 1 : -1)
    const x = (shift * (1 - progress)).toFixed(2)
    return { transform: `translate(${x}px, ${(DEPTH_REM * arc).toFixed(3)}rem) scale(${(1 + GROWTH * arc).toFixed(3)})` }
  })
