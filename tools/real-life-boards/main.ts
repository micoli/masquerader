import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import codes from '../../src/shared/realLife/codes.json' with { type: 'json' }
import { isLanguage, LABELS } from './labels.ts'
import { badgeSheets, stationSheets } from './sheets.ts'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const out = resolve(import.meta.dirname, '../../docs/real-life-boards')
const language = process.argv[2] ?? 'fr'
if (!isLanguage(language)) throw new Error(`Unknown language ${language}, expected one of ${Object.keys(LABELS).join(', ')}`)

const labels = LABELS[language]
const work = mkdtempSync(join(tmpdir(), 'mq-boards-'))
mkdirSync(out, { recursive: true })

const print = (name: string, html: string): void => {
  const source = join(work, `${name}.html`)
  const target = join(out, `${name}-${language}.pdf`)
  writeFileSync(source, html)
  execFileSync(
    CHROME,
    [
      '--headless',
      '--disable-gpu',
      `--user-data-dir=${join(work, 'profile')}`,
      '--no-pdf-header-footer',
      `--print-to-pdf=${target}`,
      source,
    ],
    { stdio: 'ignore', timeout: 60_000 },
  )
  console.log(target)
}

try {
  print('badges', badgeSheets(codes, labels, language))
  print('stations', stationSheets(codes, labels, language))
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 5 })
}
