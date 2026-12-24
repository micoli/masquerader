import { TASK_RANGE } from '../core/config'
import type { Settings } from '../core/settings'
import type { Point, SabotageKind } from '../core/types'
import type { Building } from './building'

export const isAt = (position: Point, station: Point): boolean => Math.hypot(position.x - station.x, position.y - station.y) <= TASK_RANGE

export const offeredSabotages = (settings: Settings, { sabotage }: Building): SabotageKind[] =>
  settings.communicationsSabotage && sabotage.communications.length ? ['lights', 'boiler', 'communications'] : ['lights', 'boiler']
