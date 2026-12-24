import type { Page } from '@playwright/test'
import type { TaskKind } from '../../src/shared/core/types'
import { BADGES, badgeText, STATION_IDS } from '../../src/shared/realLife/codes'
import type { RealSettings } from '../../src/shared/realLife/settings'
import type { Survey } from '../../src/shared/realLife/survey'
import { scanCode } from './camera'
import { expect, join, realHost, type Seat } from './table'

const TASKS: TaskKind[] = ['levers', 'levers', 'wires', 'wires', 'keypad', 'keypad']
const [emergency, boilerA, boilerB, communications] = STATION_IDS.slice(-4) as [string, string, string, string]

export const HOUSE: Survey = {
  ...Object.fromEntries(TASKS.map((task, i) => [STATION_IDS[i]!, { room: `Room ${i}`, use: 'task', task }])),
  [emergency]: { room: 'Kitchen', use: 'emergency' },
  [boilerA]: { room: 'Cellar', use: 'boilerA' },
  [boilerB]: { room: 'Attic', use: 'boilerB' },
  [communications]: { room: 'Garage', use: 'communications' },
}

// A lobby in a house already surveyed, where everyone wears their badge: the first seat hosts and has badge 1.
export const gather = async (pages: Page[], settings: Partial<RealSettings>): Promise<void> => {
  const [host, ...guests] = pages as [Page, ...Page[]]
  await host.addInitScript(
    ([survey, chosen]) => {
      localStorage.setItem('realLifeSurvey', survey!)
      localStorage.setItem('realHostSettings', chosen!)
    },
    [JSON.stringify(HOUSE), JSON.stringify(settings)],
  )
  const code = await realHost(host, 'Player 1')
  await Promise.all(guests.map((guest, i) => join(guest, `Player ${i + 2}`, code)))
  await Promise.all(
    pages.map(async (page, i) => {
      await scanCode(page, badgeText(BADGES[i]!))
      await expect(page.locator('.real-toast')).toHaveText(`Badge ${i + 1} is yours.`)
    }),
  )
}

export const pagesOf = (seats: Seat[]): Page[] => seats.map(({ page }) => page)

// What the hidden panel says while its button is held.
export const secretOf = async (page: Page): Promise<string> => {
  await page.getByRole('button', { name: 'Hold to see my role' }).hover()
  await page.mouse.down()
  const secret = await page.locator('.real-secret').innerText()
  await page.mouse.up()
  await expect(page.locator('.real-secret')).toHaveCount(0)
  return secret
}
