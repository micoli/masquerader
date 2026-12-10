import { TINT_IDS, type Outfit } from './outfit'

export const wearing = (silhouette: string): Outfit => ({ silhouette, tints: { main: TINT_IDS[0], second: TINT_IDS[1] } })
