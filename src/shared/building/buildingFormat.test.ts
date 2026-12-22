import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { formatBuilding } from './buildingFormat'

const folder = new URL('./buildings/', import.meta.url)
const read = (file: string) => JSON.parse(readFileSync(new URL(file, folder), 'utf8'))

describe('formatBuilding', () => {
  it.each(readdirSync(folder))('writes back everything %s holds', (file) => {
    const building = read(file)
    expect(JSON.parse(formatBuilding(building))).toEqual(building)
  })

  it('writes the mimics of a horror round', () => {
    const building = { ...read('manor.json'), maxMimics: 0 }
    expect(JSON.parse(formatBuilding(building)).maxMimics).toBe(0)
  })
})
