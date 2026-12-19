import { describe, expect, it } from 'vitest'
import { scoreLines, type Tally, taskValue, totalOf } from './scoring'

const crewmate: Tally = {
  role: 'crewmate',
  taskPoints: 0,
  taskBudget: 8,
  rightVotes: 0,
  reports: 0,
  rightContradictions: 0,
  kills: 0,
  sabotages: 0,
  vents: 0,
  seals: 0,
  cures: 0,
  crewmates: 3,
  won: false,
}
const impostor: Tally = { ...crewmate, role: 'impostor' }

describe('scoring', () => {
  it('gives 2 points per elder sign to either side, and no line without one', () => {
    expect(scoreLines({ ...crewmate, seals: 3 }).seals).toBe(6)
    expect(scoreLines({ ...impostor, seals: 1 }).seals).toBe(2)
    expect(scoreLines(crewmate)).not.toHaveProperty('seals')
  })

  it('lowers the value of a task step with time, down to half', () => {
    expect(taskValue(0)).toBe(1)
    expect(taskValue(300)).toBe(0.75)
    expect(taskValue(5000)).toBe(0.5)
  })

  it('caps a perfect crewmate at 90 points, 100 with the victory', () => {
    const perfect = { ...crewmate, taskPoints: 8, rightVotes: 9, reports: 9, rightContradictions: 9 }
    expect(totalOf(scoreLines(perfect))).toBe(90)
    expect(totalOf(scoreLines({ ...perfect, won: true }))).toBe(100)
  })

  it('caps a perfect impostor the same way', () => {
    const perfect = { ...impostor, kills: 3, sabotages: 9, vents: 9, won: true }
    expect(totalOf(scoreLines(perfect))).toBe(100)
  })

  it('makes a murder worth less when there are more crewmates', () => {
    expect(scoreLines({ ...impostor, kills: 1, crewmates: 3 }).kills).toBe(20)
    expect(scoreLines({ ...impostor, kills: 1, crewmates: 6 }).kills).toBe(10)
  })

  it('keeps the impostor lines out of a crewmate and the other way round', () => {
    expect(Object.keys(scoreLines(crewmate)).sort()).toEqual(['exposures', 'reports', 'tasks', 'votes'])
    expect(Object.keys(scoreLines(impostor)).sort()).toEqual(['kills', 'sabotages', 'vents'])
  })
})
