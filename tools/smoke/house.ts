import type { Page } from '@playwright/test'
import { BADGES, badgeText, STATION_IDS, stationText } from '../../src/shared/realLife/codes'
import type { RealSettings } from '../../src/shared/realLife/settings'
import type { Survey } from '../../src/shared/realLife/survey'
import { scanCode } from './camera'
import { expect, join, realHost, type Seat, screen } from './table'

const [emergency, boilerA, boilerB, communications] = STATION_IDS.slice(-4) as [string, string, string, string]

// Eight points of tasks, all of the same kind: everyone is given every one of them.
export const HOUSE: Survey = {
  ...Object.fromEntries(STATION_IDS.slice(0, 8).map((id, i) => [id, { room: `Room ${i + 1}`, use: 'task', task: 'keypad' }])),
  [emergency]: { room: 'Kitchen', use: 'emergency' },
  [boilerA]: { room: 'Cellar', use: 'boilerA' },
  [boilerB]: { room: 'Attic', use: 'boilerB' },
  [communications]: { room: 'Garage', use: 'communications' },
}

// A lobby in a house already surveyed, where everyone wears their badge: the first seat hosts and has badge 1.
export const gather = async (pages: Page[], settings: Partial<RealSettings>): Promise<void> => {
  const [host, ...guests] = pages as [Page, ...Page[]]
  await furnish(host, settings)
  const code = await realHost(host, 'Player 1')
  await Promise.all(guests.map((guest, i) => join(guest, `Player ${i + 2}`, code)))
  await wearBadges(pages)
}

// The survey and the settings the host's device remembers from another evening.
export const furnish = (host: Page, settings: Partial<RealSettings>): Promise<unknown> =>
  host.addInitScript(
    ([survey, chosen]) => {
      localStorage.setItem('realLifeSurvey', survey!)
      localStorage.setItem('realHostSettings', chosen!)
    },
    [JSON.stringify(HOUSE), JSON.stringify(settings)],
  )

export const wearBadges = (pages: Page[]): Promise<unknown> =>
  Promise.all(
    pages.map(async (page, i) => {
      await scanCode(page, badgeText(BADGES[i]!))
      await expect(page.locator('.real-toast')).toHaveText(`Badge ${i + 1} is yours.`)
    }),
  )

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

// Types the code of the safe, whose digits are shuffled.
export const playKeypad = async (page: Page): Promise<void> => {
  const code = await page.getByRole('dialog', { name: 'Open the safe' }).locator('.code').innerText()
  for (const digit of code) await page.locator('.keypad').getByRole('button', { name: digit, exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Open the safe' })).toHaveCount(0)
}

export const doTask = async (page: Page, station: number): Promise<void> => {
  await scanCode(page, stationText(STATION_IDS[station - 1]!))
  await playKeypad(page)
}

export const everyone = (pages: Page[], phase: string): Promise<unknown> =>
  Promise.all(pages.map((page) => expect(screen(page, phase)).toBeVisible({ timeout: 60_000 })))

export const rolesOf = async (pages: Page[]): Promise<{ killer: Page; crew: Page[] }> => {
  const secrets: string[] = []
  for (const page of pages) secrets.push(await secretOf(page))
  const crew = pages.filter((_, i) => !secrets[i]!.includes('Impostor'))
  expect(crew).toHaveLength(pages.length - 1)
  return { killer: pages.find((page) => !crew.includes(page))!, crew }
}

export const progressOf = (page: Page): Promise<number> => page.locator('.crew-progress').evaluate((bar: HTMLProgressElement) => bar.value)

// One finger holds the panel open while another one taps.
export const sabotageBoiler = async (page: Page): Promise<void> => {
  await page.getByRole('button', { name: 'Hold to see my role' }).hover()
  await page.mouse.down()
  await page.getByRole('button', { name: 'Sabotage the boiler' }).dispatchEvent('pointerdown', { pointerId: 2 })
  await shot(page, 'sabotage')
  await page.mouse.up()
}

// Kept aside to look at what the phones showed.
export const shot = (page: Page, name: string): Promise<unknown> => page.screenshot({ path: `node_modules/.cache/smoke-shots/${name}.png` })
