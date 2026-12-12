import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sources = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sources(join(directory, entry.name)) : /\.(ts|tsx)$/.test(entry.name) ? [join(directory, entry.name)] : [],
  )

describe('peer-to-peer module', () => {
  it('imports nothing from the game it was extracted from', () => {
    const outside = sources(__dirname).filter((file) => /from '\.\.\/\.\.\//.test(readFileSync(file, 'utf8')) || /from '(\.\.\/)+src\//.test(readFileSync(file, 'utf8')))
    expect(outside).toEqual([])
  })
})
