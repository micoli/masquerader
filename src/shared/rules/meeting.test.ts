import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../core/settings'
import { Meeting } from './meeting'

const meeting = () => new Meeting('a', null, DEFAULT_SETTINGS)

describe('meeting remarks', () => {
  it('lets a player accuse only once per meeting', () => {
    const m = meeting()
    m.say({ from: 'a', remark: 'sawKill', about: 'b' }, false)
    m.say({ from: 'a', remark: 'sawVent', about: 'c' }, false)
    expect(m.viewFor('a', false).chat).toHaveLength(1)
  })

  it('ignores a remark already made about the same player', () => {
    const m = meeting()
    m.say({ from: 'a', remark: 'suspect', about: 'b' }, false)
    m.say({ from: 'a', remark: 'suspect', about: 'b' }, false)
    m.say({ from: 'a', remark: 'suspect', about: 'c' }, false)
    m.say({ from: 'a', remark: 'nearBody', about: 'b' }, false)
    expect(m.viewFor('a', false).chat).toHaveLength(3)
  })

  it('lets a player give a single alibi per meeting', () => {
    const m = meeting()
    m.say({ from: 'a', remark: 'alibi', about: null, spot: { room: 'library' } }, false)
    m.say({ from: 'a', remark: 'alibi', about: 'b', spot: { room: 'kitchen' } }, false)
    expect(m.viewFor('a', false).said).toEqual([{ remark: 'alibi', about: null, spot: { room: 'library' } }])
  })

  it('keeps contradictions apart from accusations', () => {
    const m = meeting()
    m.say({ from: 'a', remark: 'contradiction', about: 'b', spot: { room: 'library' } }, false)
    m.say({ from: 'a', remark: 'sawKill', about: 'b' }, false)
    expect(m.accusations()).toEqual(['b'])
    expect(m.viewFor('a', false).remarksAbout).toEqual({ b: { contradiction: 1, sawKill: 1 } })
  })

  it('never limits free text', () => {
    const m = meeting()
    m.say({ from: 'a', text: 'hi' }, false)
    m.say({ from: 'a', text: 'hi' }, false)
    expect(m.viewFor('a', false).chat).toHaveLength(2)
  })

  it('counts the remarks of the living about each player', () => {
    const m = meeting()
    m.say({ from: 'a', remark: 'sawKill', about: 'c' }, false)
    m.say({ from: 'b', remark: 'suspect', about: 'c' }, false)
    m.say({ from: 'd', remark: 'suspect', about: 'c' }, false)
    m.say({ from: 'e', remark: 'suspect', about: 'c' }, true)
    expect(m.viewFor('a', false).remarksAbout).toEqual({ c: { sawKill: 1, suspect: 2 } })
  })

  it('tells each player the remarks they already made', () => {
    const m = meeting()
    m.say({ from: 'a', remark: 'suspect', about: 'b' }, false)
    m.say({ from: 'c', remark: 'sawVent', about: 'b' }, false)
    expect(m.viewFor('a', false).said).toEqual([{ remark: 'suspect', about: 'b' }])
  })
})

describe('meeting accusations', () => {
  it('lists the players accused by the living', () => {
    const m = meeting()
    m.say({ from: 'a', remark: 'sawKill', about: 'c' }, false)
    m.say({ from: 'b', remark: 'sawVent', about: 'd' }, false)
    m.say({ from: 'e', remark: 'sawKill', about: 'f' }, true)
    m.say({ from: 'g', remark: 'suspect', about: 'h' }, false)
    expect(m.accusations()).toEqual(['c', 'd'])
  })
})
