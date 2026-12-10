// Cells of the 8×3 palette texture of each silhouette: the shirt takes the main tint, the trousers the second.
export const CLOTHES: Record<string, { main: number; second: number }> = {
  'character-female-a': { main: 9, second: 17 },
  'character-female-b': { main: 12, second: 19 },
  'character-female-c': { main: 15, second: 18 },
  'character-female-d': { main: 13, second: 17 },
  'character-female-e': { main: 14, second: 19 },
  'character-female-f': { main: 16, second: 18 },
  'character-male-a': { main: 10, second: 18 },
  'character-male-b': { main: 11, second: 17 },
  'character-male-c': { main: 14, second: 19 },
  'character-male-d': { main: 15, second: 17 },
  'character-male-e': { main: 9, second: 19 },
  'character-male-f': { main: 13, second: 18 },
}

// How far hats rise above the shortest heads, for silhouettes whose hair is taller across the whole head; a narrow bun hides in the crown.
export const HAIR_LIFT: Record<string, number> = {
  'character-female-e': 0.03,
  'character-male-b': 0.03,
}

export const PALETTE_COLUMNS = 8
export const PALETTE_ROWS = 3
