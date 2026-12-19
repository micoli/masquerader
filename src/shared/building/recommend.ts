import type { BuildingDef } from './building'

const fits = (building: Pick<BuildingDef, 'players'>, count: number) =>
  !building.players || (count >= building.players.min && count <= building.players.max)

// Ids of the buildings suited to `count` players; empty when none is, so that nothing gets highlighted.
export const recommendedBuildings = (buildings: Record<string, Pick<BuildingDef, 'players'>>, count: number): Set<string> => {
  const ids = Object.keys(buildings).filter((id) => fits(buildings[id]!, count))
  return new Set(ids.length === Object.keys(buildings).length ? [] : ids)
}
