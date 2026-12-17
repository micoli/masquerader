import { describe, expect, it } from 'vitest'
import { collides } from '../space/movement'
import { compile, fromJson } from './building'
import { checkBuilding } from './buildingCheck'
import type { BuildingJson } from './buildingSchema'
import manor from './buildings/manor.json'

const base = manor as unknown as BuildingJson

const withStation = (station: { x: number; y: number; turn?: number }): BuildingJson => ({
  ...base,
  templates: [{ kind: 'wires', stations: [station] }, ...base.templates.slice(1)],
})

describe('a station', () => {
  it('is used from the cell in front of its prop, whatever room corner that is', () => {
    const [first] = compile(fromJson(withStation({ x: 5, y: 3, turn: 6 }))).templates[0]!.stations
    expect(first).toMatchObject({ room: 'library', x: 6.5, y: 3.5, prop: { x: 5.5, y: 3.5 }, turn: 6 })
  })

  it('is used from a corner cell when it faces a diagonal', () => {
    const [first] = compile(fromJson(withStation({ x: 5, y: 3, turn: 3 }))).templates[0]!.stations
    expect(first).toMatchObject({ x: 6.5, y: 4.5 })
  })

  it('blocks every cell it overlaps when it stands half a cell off the grid', () => {
    const building = compile(fromJson(withStation({ x: 5.5, y: 3 })))
    expect(collides(building, 6.3, 3.5)).toBe(true)
    expect(building.solidIndex.get(3 * building.width + 6)).toContainEqual({ x: 5.5, y: 3 })
  })

  it('faces south unless told otherwise', () => {
    const [first] = compile(fromJson(withStation({ x: 5, y: 3 }))).templates[0]!.stations
    expect(first).toMatchObject({ x: 5.5, y: 4.5 })
  })

  it('refuses to stand outside every room', () => {
    expect(() => fromJson(withStation({ x: 20, y: 9 }))).toThrow('outside every room')
    expect(fromJson(withStation({ x: 20, y: 9 }), false).templates[0]!.stations[0]!.room).toBe('')
    expect(checkBuilding(withStation({ x: 20, y: 9 })).join('\n')).toContain('outside every room')
  })

  it('puts its prop on a cell that blocks players', () => {
    const building = compile(fromJson(withStation({ x: 5, y: 3 })))
    expect(building.solidIndex.get(3 * building.width + 5)).toEqual([{ x: 5, y: 3 }])
  })
})
