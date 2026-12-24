import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it, vi } from 'vitest'
import { nameOf, playedAs, SETUPS } from './rounds'

vi.setConfig({ testTimeout: 60_000 })

const file = join(import.meta.dirname, 'rounds.json')
const freezing = process.env.FREEZE === '1'

if (freezing)
  writeFileSync(file, `${JSON.stringify(Object.fromEntries(SETUPS.map((setup) => [nameOf(setup), playedAs(setup)])), null, 2)}\n`)

const frozen: Record<string, string> = JSON.parse(readFileSync(file, 'utf8'))

// A difference means that the 3D game changed: see README.md before freezing it again.
it.each(SETUPS.map((setup) => ({ name: nameOf(setup), setup })))('plays the $name round as before', ({ name, setup }) => {
  expect(playedAs(setup)).toBe(frozen[name])
})
