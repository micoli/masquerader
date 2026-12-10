export const COLORS = [
  '#e5383b',
  '#2f6fed',
  '#2b9348',
  '#ff70a6',
  '#ff8500',
  '#ffd60a',
  '#22223b',
  '#f8f9fa',
  '#7b2cbf',
  '#00b4d8',
]

export const SILHOUETTES = ['female', 'male'].flatMap((kind) =>
  ['a', 'b', 'c', 'd', 'e', 'f'].map((letter) => `character-${kind}-${letter}`),
)

export const BOT_NAMES = [
  'Arlequin',
  'Colombine',
  'Pierrot',
  'Scaramouche',
  'Pantalone',
  'Isabella',
  'Brighella',
  'Rosaura',
  'Pulcinella',
  'Smeraldina',
]
