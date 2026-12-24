import { describe, expect, it } from 'vitest'
import type { TaskKind } from '../core/types'
import { REAL_LIFE_KINDS } from '../rules/taskKinds'
import { STATION_IDS } from './codes'
import {
  mechanicsOf,
  type Survey,
  type SurveyedStation,
  sanitizeStation,
  sanitizeSurvey,
  surveyed,
  surveyIssues,
  surveyWarnings,
  templatesOf,
} from './survey'

const tasks = (...kinds: TaskKind[]): SurveyedStation[] => kinds.map((task) => ({ room: 'Hall', use: 'task', task }))
const other = (use: 'emergency' | 'boilerA' | 'boilerB' | 'communications'): SurveyedStation => ({ room: 'Hall', use })
const survey = (...stations: SurveyedStation[]): Survey => Object.fromEntries(stations.map((station, i) => [STATION_IDS[i]!, station]))

const ENOUGH = tasks('levers', 'mice', 'wires')

describe('survey', () => {
  it.each([
    ['a button and tasks that add up', survey(other('emergency'), ...ENOUGH), []],
    ['an empty house', {}, ['emergency', 'tasks']],
    ['no emergency button', survey(...ENOUGH), ['emergency']],
    ['no task', survey(other('emergency')), ['tasks']],
    ['too little work', survey(other('emergency'), ...tasks('wires', 'levers')), ['tasks']],
    ['work that cannot add up exactly', survey(other('emergency'), ...tasks('mice', 'cups', 'laser')), ['tasks']],
    ['a delivery with only one code', survey(other('emergency'), ...tasks('mice', 'cups', 'swipe', 'delivery')), ['tasks']],
    ['a delivery between two codes', survey(other('emergency'), ...tasks('mice', 'cups', 'delivery', 'delivery')), []],
  ])('judges a house with %s', (_, house, issues) => {
    expect(surveyIssues(house as Survey, 4)).toEqual(issues)
  })

  it('only warns when the players will queue, or when a delivery goes nowhere', () => {
    expect(surveyWarnings(survey(other('emergency'), ...ENOUGH), 4)).toEqual(['crowded'])
    expect(surveyWarnings(survey(...ENOUGH, ...tasks('delivery')), 4)).toEqual(['loneDelivery'])
    expect(surveyWarnings(survey(...ENOUGH, ...tasks('swipe')), 4)).toEqual([])
  })

  it('turns off the mechanics that miss a code', () => {
    expect(mechanicsOf(survey(other('boilerA')))).toEqual({ boiler: false, communications: false })
    expect(mechanicsOf(survey(other('boilerA'), other('boilerB'), other('communications')))).toEqual({ boiler: true, communications: true })
  })

  it('chains the codes of deliveries by two', () => {
    const [a, b, c] = STATION_IDS
    expect(templatesOf(survey(...tasks('delivery', 'delivery', 'delivery'))).map(({ stations }) => stations)).toEqual([
      [a, b],
      [c, a],
    ])
  })

  it('offers the tasks of every universe, but not the one that only exists to be seen', () => {
    expect(REAL_LIFE_KINDS).toHaveLength(20)
    expect(REAL_LIFE_KINDS).toEqual(expect.arrayContaining(['laser', 'champagne', 'codex']))
    expect(sanitizeStation({ room: 'Hall', use: 'task', task: 'candelabra' })).toBeNull()
  })

  it('moves a unique use from one code to another', () => {
    const [first, second] = STATION_IDS
    const moved = surveyed(survey(other('emergency')), second!, other('emergency'))
    expect(moved[first!]).toBeUndefined()
    expect(moved[second!]).toEqual(other('emergency'))
  })

  it('drops what a stored survey should not hold', () => {
    const stored = {
      [STATION_IDS[0]!]: other('emergency'),
      stranger: other('boilerA'),
      [STATION_IDS[1]!]: { room: '', use: 'task', task: 'wires' },
    }
    expect(sanitizeSurvey(stored)).toEqual({ [STATION_IDS[0]!]: other('emergency') })
    expect(sanitizeSurvey('nonsense')).toEqual({})
  })
})
