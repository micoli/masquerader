import { MASKS, TINT_IDS, type Outfit } from './outfit'

export const wearing = (silhouette: string): Outfit => ({ silhouette, mask: MASKS[0], hat: null, gloves: null, cape: null, tints: { main: TINT_IDS[0], second: TINT_IDS[1] } })
