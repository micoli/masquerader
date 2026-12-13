import { describe, expect, it } from 'vitest'
import { seeded } from '../sim/simulate'
import { type Candidate, drawRoles } from './draw'
import { noChances, type RoleChances } from './roles'

const players = (crew: number, impostors: number): Candidate[] => [
  ...Array.from({ length: impostors }, (_, i) => ({ id: `i${i}`, role: 'impostor' as const, forced: false })),
  ...Array.from({ length: crew }, (_, i) => ({ id: `c${i}`, role: 'crewmate' as const, forced: false })),
]

const chances = (overrides: Partial<RoleChances>): RoleChances => ({ ...noChances(), ...overrides })

describe('drawing the special roles', () => {
  it('draws nothing by default', () => {
    const { specials, lovers } = drawRoles(players(6, 1), noChances(), 0, seeded(1))
    expect(specials.size).toBe(0)
    expect(lovers).toBeNull()
  })

  it('does not consume the random sequence by default', () => {
    let calls = 0
    drawRoles(players(8, 2), noChances(), 0, () => {
      calls++
      return 0.5
    })
    expect(calls).toBe(0)
  })

  it('gives a role at 100 % to a player of its side', () => {
    const { specials } = drawRoles(players(6, 1), chances({ butler: 100, forger: 100 }), 0, seeded(2))
    const holders = Object.fromEntries([...specials].map(([id, role]) => [role, id]))
    expect(holders.butler).toMatch(/^c/)
    expect(holders.forger).toMatch(/^i/)
  })

  it('never rolls a role at 0 %', () => {
    const { specials } = drawRoles(players(6, 1), chances({ butler: 0 }), 0, () => 0)
    expect(specials.size).toBe(0)
  })

  it('keeps at least 2 plain crewmates', () => {
    const all = chances({ butler: 100, bodyguard: 100, perfumer: 100, doorman: 100, fortuneTeller: 100, jester: 100 })
    const { specials } = drawRoles(players(4, 1), all, 0, seeded(3))
    const plain = players(4, 1).filter((p) => p.role === 'crewmate' && !specials.has(p.id))
    expect(plain.length).toBe(2)
    expect(specials.size).toBe(2)
  })

  it('needs 6 players for a neutral', () => {
    expect(drawRoles(players(4, 1), chances({ jester: 100 }), 0, seeded(4)).specials.size).toBe(0)
    expect(drawRoles(players(5, 1), chances({ jester: 100 }), 0, seeded(4)).specials.size).toBe(1)
  })

  it('never makes the valet the only impostor', () => {
    expect(drawRoles(players(6, 1), chances({ valet: 100 }), 0, seeded(5)).specials.size).toBe(0)
    expect(drawRoles(players(6, 2), chances({ valet: 100 }), 0, seeded(5)).specials.size).toBe(1)
  })

  it('does not turn a forced player into a neutral', () => {
    const forced = players(5, 1).map((p) => ({ ...p, forced: true }))
    expect(drawRoles(forced, chances({ gambler: 100 }), 0, seeded(6)).specials.size).toBe(0)
  })

  it('links two lovers from 6 players, any team', () => {
    const { lovers } = drawRoles(players(5, 1), noChances(), 100, seeded(7))
    expect(lovers).toHaveLength(2)
    expect(new Set(lovers).size).toBe(2)
    expect(drawRoles(players(4, 1), noChances(), 100, seeded(7)).lovers).toBeNull()
  })
})
