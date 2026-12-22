import { SIGHT_RANGE } from '../core/config'
import type { Point } from '../core/types'
import { canSee } from '../space/visibility'
import type { Building } from './building'
import { angleOf, type Room } from './furnish'

export interface Camera extends Point {
  room: Room
  turn: number
  sweep: number
  index: number
}

export const CAMERA_FOV = Math.PI / 3
// Seconds of a full swing to one side, to the other and back.
export const SWEEP_SECONDS = 8

// Where the camera aims at a time, as the angle whose sine and cosine are the x and y of the direction.
export const headingOf = ({ turn, sweep }: Camera, clock: number): number =>
  angleOf(turn) + ((sweep * Math.PI) / 180) * Math.sin((2 * Math.PI * clock) / SWEEP_SECONDS)

const angleBetween = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

export const aimsAt = (camera: Camera, clock: number, point: Point): boolean =>
  angleBetween(Math.atan2(point.x - camera.x, point.y - camera.y), headingOf(camera, clock)) <= CAMERA_FOV / 2

export const films = (
  building: Building,
  camera: Camera,
  clock: number,
  point: Point,
  range = SIGHT_RANGE,
  shut?: Parameters<typeof canSee>[4],
): boolean => aimsAt(camera, clock, point) && canSee(building, camera, point, range, shut)
