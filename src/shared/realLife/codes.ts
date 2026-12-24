import table from './codes.json' with { type: 'json' }

// What a printed code was made for; the survey may give a station code another use.
export type StationMark = 'station' | 'emergency' | 'boilerA' | 'boilerB' | 'communications'

export type Code =
  { family: 'badge'; id: string; number: number } | { family: 'station'; id: string; mark: StationMark; number: number | null }

export const BADGES: readonly string[] = table.badges

const STATIONS = new Map<string, Omit<Extract<Code, { family: 'station' }>, 'family' | 'id'>>([
  ...table.stations.map((id, index) => [id, { mark: 'station' as const, number: index + 1 }] as const),
  [table.emergency, { mark: 'emergency', number: null }],
  [table.boilerA, { mark: 'boilerA', number: null }],
  [table.boilerB, { mark: 'boilerB', number: null }],
  [table.communications, { mark: 'communications', number: null }],
])

export const STATION_IDS: readonly string[] = [...STATIONS.keys()]

export const badgeNumber = (id: string): number | null => (BADGES.includes(id) ? BADGES.indexOf(id) + 1 : null)

export const stationCode = (id: string): Extract<Code, { family: 'station' }> | null => {
  const known = STATIONS.get(id)
  return known ? { family: 'station', id, ...known } : null
}

export const badgeText = (id: string): string => `mq:p:${id}`

export const stationText = (id: string): string => `mq:s:${id}`

// Any text a camera may read; null for whatever is not a code of the boards.
export const readCode = (text: unknown): Code | null => {
  if (typeof text !== 'string') return null
  const [, family, id] = text.match(/^mq:([ps]):([a-z0-9]+)$/) ?? []
  if (!family || !id) return null
  if (family === 's') return stationCode(id)
  const number = badgeNumber(id)
  return number ? { family: 'badge', id, number } : null
}
