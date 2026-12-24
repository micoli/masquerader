import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { expect, it } from 'vitest'
import type { WorldSave } from '../../src/shared/core/world'
import { MOMENTS, resumedAs } from './saves'

const dir = join(import.meta.dirname, 'saves')
const resumed = join(import.meta.dirname, 'saves.json')
const fileOf = (moment: string) => join(dir, `${moment}.json.gz`)
const read = (moment: string): WorldSave => JSON.parse(gunzipSync(readFileSync(fileOf(moment))).toString())
const moments = Object.keys(MOMENTS)

// A save already kept stands for the games of the players: it is never made again, only what it becomes is.
if (process.env.FREEZE === '1') {
  Object.entries(MOMENTS).forEach(([moment, reach]) => {
    if (!existsSync(fileOf(moment))) writeFileSync(fileOf(moment), gzipSync(JSON.stringify(reach().save())))
  })
  writeFileSync(resumed, `${JSON.stringify(Object.fromEntries(moments.map((moment) => [moment, resumedAs(read(moment))])), null, 2)}\n`)
}

const frozen = JSON.parse(readFileSync(resumed, 'utf8'))

it.each(moments)('resumes a %s saved by a former version as before', (moment) => {
  expect(resumedAs(read(moment))).toEqual(frozen[moment])
})
