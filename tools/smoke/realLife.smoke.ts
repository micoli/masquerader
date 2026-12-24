import { BADGES, badgeText, STATION_IDS, stationText } from '../../src/shared/realLife/codes'
import { scanCode } from './camera'
import { expect, join, realHost, test } from './table'

test.skip(!process.env.SMOKE_LOCAL, 'the real-life mode is not offered to everyone yet')

test.use({ viewport: { width: 390, height: 780 }, hasTouch: true })

test('opens a real-life game that friends join with an ordinary code', async ({ sit }) => {
  const [{ page: hosting, leave }, { page: guest }] = [await sit('host'), await sit('guest')]
  const code = await realHost(hosting, 'Smoke host')
  await join(guest, 'Smoke guest', code)
  await expect(guest.locator('.real-roster li')).toHaveCount(2)
  await expect(hosting.getByRole('button', { name: 'At least 4 players are needed' })).toBeDisabled()
  await guest.reload()
  await expect(guest.locator('.real-roster li')).toHaveCount(2)
  await leave()
  await expect(guest.locator('.notice')).toContainText('unreachable')
  await expect(guest.getByRole('button', { name: 'At least 4 players are needed' })).toBeVisible({ timeout: 40_000 })
  await expect(guest.locator('.real-roster li.away')).toHaveCount(1)
})

test('reads the codes of the boards with the camera', async ({ sit }) => {
  const { page } = await sit('host')
  await realHost(page, 'Smoke host')
  await scanCode(page, stationText(STATION_IDS[6]!))
  await expect(page.locator('.real-toast')).toHaveText('Station 7')
  await scanCode(page, badgeText(BADGES[11]!))
  await expect(page.locator('.real-toast')).toHaveText('Badge 12')
  await scanCode(page, 'https://example.org')
  await expect(page.locator('.real-toast')).toHaveText('This code does nothing right now.')
  await page.screenshot({ path: 'node_modules/.cache/smoke-shots/lobby.png' })
})

test('surveys the house, and finds it again for the next game', async ({ sit }) => {
  const { page } = await sit('host')
  await realHost(page, 'Smoke host')
  await page.getByRole('button', { name: 'Survey the house' }).click()
  await scanCode(page, stationText(STATION_IDS.at(-4)!))
  await page.getByRole('combobox', { name: 'Room' }).fill('Kitchen')
  await expect(page.getByRole('combobox', { name: 'Use' })).toHaveValue('emergency')
  await page.getByRole('button', { name: 'Save' }).click()
  await scanCode(page, stationText(STATION_IDS[0]!))
  await expect(page.getByRole('combobox', { name: 'Room' })).toHaveValue('Kitchen')
  await page.screenshot({ path: 'node_modules/.cache/smoke-shots/station.png' })
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.locator('.real-station')).toHaveCount(2)
  await page.getByRole('button', { name: 'Survey done' }).click()
  await page.screenshot({ path: 'node_modules/.cache/smoke-shots/survey.png', fullPage: true })
  await realHost(page, 'Smoke host')
  await expect(page.getByText('Codes surveyed: 2, of which 1 for tasks.')).toBeVisible()
})
