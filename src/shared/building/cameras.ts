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

// Where the camera aims, as the angle whose sine and cosine are the x and y of the direction.
export const headingOf = ({ turn }: Camera): number => angleOf(turn)

const angleBetween = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

export const films = (building: Building, camera: Camera, point: Point, range = SIGHT_RANGE, shut?: Parameters<typeof canSee>[4]) =>
  angleBetween(Math.atan2(point.x - camera.x, point.y - camera.y), headingOf(camera)) <= CAMERA_FOV / 2 &&
  canSee(building, camera, point, range, shut)
