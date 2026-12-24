import type { Page } from '@playwright/test'
import { BADGES, badgeText, STATION_IDS, stationText } from '../../src/shared/realLife/codes'
import { scanCode } from './camera'
import { doTask, gather, pagesOf, playKeypad, secretOf } from './house'
import { expect, join, realHost, screen, test } from './table'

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
  await expect(page.locator('.real-toast')).toHaveText('Badge 12 is yours.')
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

test('starts a round once everyone wears a badge, and does tasks', async ({ sit }) => {
  const pages = pagesOf(await Promise.all(['a', 'b', 'c', 'd'].map(sit)))
  await gather(pages, { scatterSeconds: 15 })
  const [host] = pages as [Page]
  await host.screenshot({ path: 'node_modules/.cache/smoke-shots/ready.png', fullPage: true })
  await host.getByRole('button', { name: 'Start the round' }).click()
  await Promise.all(pages.map((page) => expect(screen(page, 'reveal')).toBeVisible()))
  const secrets: string[] = []
  for (const page of pages) secrets.push(await secretOf(page))
  expect(secrets.filter((secret) => secret.includes('Impostor'))).toHaveLength(1)
  await host.getByRole('button', { name: 'Hold to see my role' }).hover()
  await host.mouse.down()
  await host.screenshot({ path: 'node_modules/.cache/smoke-shots/secret.png' })
  await host.mouse.up()
  await Promise.all(pages.map((page) => expect(screen(page, 'playing')).toBeVisible({ timeout: 40_000 })))
  const crew = pages[secrets.findIndex((secret) => !secret.includes('Impostor'))]!
  await scanCode(crew, stationText(STATION_IDS[2]!))
  await expect(crew.getByRole('dialog', { name: 'Open the safe' })).toBeVisible()
  await crew.screenshot({ path: 'node_modules/.cache/smoke-shots/task.png' })
  await playKeypad(crew)
  await expect(crew.locator('.real-tasks li.done')).toHaveCount(1)
  await crew.screenshot({ path: 'node_modules/.cache/smoke-shots/playing.png' })
  await expect.poll(() => host.locator('.crew-progress').evaluate((bar: HTMLProgressElement) => bar.value)).toBeGreaterThan(0)
  await doTask(pages[secrets.findIndex((secret) => secret.includes('Impostor'))]!, 1)
  expect(await host.locator('.crew-progress').evaluate((bar: HTMLProgressElement) => bar.value)).toBeCloseTo(1 / 24)
})
