import type { Prop } from './furnish'

// Sizes and thickness of the rug models built by tools/props/models/rug.ts.
const RUGS: Record<string, { width: number; depth: number }> = {
  'rug-red': { width: 2.8, depth: 1.9 },
  'rug-green': { width: 1.9, depth: 1.9 },
}
export const RUG_HEIGHT = 0.024

const isRug = ({ model }: Prop) => model in RUGS

const covers = (rug: Prop, { x, y }: Prop) => {
  const { width, depth } = RUGS[rug.model]!
  const [across, along] = rug.turn % 2 === 0 ? [width, depth] : [depth, width]
  return Math.abs(x - rug.x) < across / 2 && Math.abs(y - rug.y) < along / 2
}

// Props standing on a rug are raised onto it instead of sinking into it; hung or lifted props keep their height.
export const standOnRugs = (props: Prop[]): Prop[] => {
  const rugs = props.filter(isRug)
  return props.map((prop) => {
    if (isRug(prop) || prop.lift > 0 || !rugs.some((rug) => covers(rug, prop))) return prop
    return { ...prop, lift: RUG_HEIGHT }
  })
}
