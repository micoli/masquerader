import type { BuildingJson } from '../../../src/shared/building/buildingSchema'

const json = async <T>(response: Response): Promise<T> => {
  const body = await response.json()
  if (!response.ok) throw new Error(body.error ?? response.statusText)
  return body as T
}

export const listBuildings = () => fetch('/api/buildings').then((r) => json<string[]>(r))
export const listModels = () => fetch('/api/models').then((r) => json<string[]>(r))
export const loadBuilding = (id: string) => fetch(`/api/buildings/${id}`).then((r) => json<BuildingJson>(r))

export const saveBuilding = (building: BuildingJson) =>
  fetch(`/api/buildings/${building.id}`, { method: 'PUT', body: JSON.stringify(building) }).then((r) => json<{ saved: string }>(r))
