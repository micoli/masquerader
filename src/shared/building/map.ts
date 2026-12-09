import { building } from './building'
import type { Point } from '../core/types'

export const mapWidth = (): number => building().width
export const mapHeight = (): number => building().height
export const rooms = () => building().rooms
export const spawn = (): Point => building().spawn

export const isWall = (x: number, y: number): boolean => {
  const { floor, width } = building()
  const cellX = Math.floor(x)
  if (cellX < 0 || cellX >= width) return true
  return !floor[Math.floor(y) * width + cellX]
}
