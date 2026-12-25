import type { Page } from '@playwright/test'
import { BADGES, badgeText, STATION_IDS, stationText } from '../../src/shared/realLife/codes'
import { scanCode } from './camera'
import {
  doTask,
  everyone,
  furnish,
  gather,
  pagesOf,
  playKeypad,
  progressOf,
  rolesOf,
  sabotageBoiler,
  secretOf,
  shot,
  wearBadges,
} from './house'
import { expect, join, realHost, test } from './table'

test.skip(!process.env.SMOKE_LOCAL, 'the real-life mode is not deployed yet')

// A successor is sent the game every 10 s.
const REPLICA_MS = 12_000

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

test('plays a round: roles, tasks, a murder, its report, the vote and the end', async ({ sit }) => {
  // The countdowns alone last a minute, more on a busy machine.
  test.setTimeout(240_000)
  const pages = pagesOf(await Promise.all(['a', 'b', 'c', 'd'].map(sit)))
  await gather(pages, { scatterSeconds: 15 })
  const [host] = pages as [Page]
  await shot(host, 'ready')
  await host.getByRole('button', { name: 'Start the round' }).click()
  await everyone(pages, 'reveal')
  const { killer, crew } = await rolesOf(pages)
  const [worker, victim, witness] = crew as [Page, Page, Page]
  await everyone(pages, 'playing')

  await scanCode(worker, stationText(STATION_IDS[2]!))
  await expect(worker.getByRole('dialog', { name: 'Open the safe' })).toBeVisible()
  await shot(worker, 'task')
  await playKeypad(worker)
  await expect(worker.locator('.real-tasks li.done')).toHaveCount(1)
  await shot(worker, 'playing')
  await expect.poll(() => progressOf(host)).toBeCloseTo(1 / 24)
  await doTask(killer, 1)
  expect(await progressOf(host)).toBeCloseTo(1 / 24)

  await expect(async () => {
    await scanCode(killer, badgeText(BADGES[pages.indexOf(victim)]!))
    await expect(killer.locator('.real-toast')).toHaveText('Done. Touch their shoulder.', { timeout: 2000 })
  }).toPass()
  await expect(victim.getByRole('heading', { name: 'You are dead' })).toBeVisible()
  await shot(victim, 'dead')

  await worker.getByRole('button', { name: 'Pause' }).click()
  await Promise.all(pages.map((page) => expect(page.getByRole('heading', { name: 'Game paused' })).toBeVisible()))
  await expect(killer.getByRole('button', { name: 'Resume the game' })).toHaveCount(killer === host ? 1 : 0)
  await shot(host, 'pause')
  await host.getByRole('button', { name: 'Resume the game' }).click()
  await everyone(pages, 'scatter')
  await everyone(pages, 'playing')

  await sabotageBoiler(killer)
  await expect(host.getByRole('alert')).toContainText('The boiler is about to blow up')
  await shot(worker, 'boiler')
  await scanCode(worker, stationText(STATION_IDS.at(-3)!))
  await expect(worker.locator('.real-toast')).toContainText('Code recorded')
  await scanCode(witness, stationText(STATION_IDS.at(-2)!))
  await expect(host.getByRole('alert')).toHaveCount(0)

  await scanCode(witness, badgeText(BADGES[pages.indexOf(victim)]!))
  await witness.getByRole('button', { name: 'Report', exact: true }).click()
  await everyone(pages, 'gathering')
  await expect(host.getByRole('heading', { name: 'Meeting: Kitchen' })).toBeVisible()
  await shot(host, 'gathering')

  const living = pages.filter((page) => page !== victim)
  await Promise.all(living.map((page) => page.getByRole('button', { name: 'I am there' }).click()))
  await everyone(pages, 'meeting')
  await Promise.all(living.map((page) => page.getByRole('button', { name: /Go to the vote/ }).click()))
  await expect(host.getByRole('heading', { name: 'Vote', exact: true })).toBeVisible()
  await shot(witness, 'vote')
  await expect(victim.getByText('The dead do not vote.')).toBeVisible()
  for (const page of [witness, worker]) {
    await page.getByRole('button', { name: `Player ${pages.indexOf(killer) + 1}`, exact: true }).click()
    await page.getByRole('button', { name: 'Vote', exact: true }).click()
  }
  await killer.getByRole('button', { name: 'Skip', exact: true }).click()
  await expect(host.getByRole('heading', { name: 'Result of the vote' })).toBeVisible()
  await shot(witness, 'result')

  await everyone(pages, 'ended')
  await expect(host.getByRole('heading', { name: 'The guests win!' })).toBeVisible()
  await shot(witness, 'end')
  await host.getByRole('button', { name: 'Back to lobby' }).click()
  await host.getByRole('dialog').getByRole('button', { name: 'Back to lobby' }).click()
  await everyone(pages, 'lobby')
  await expect(host.getByRole('button', { name: 'Start the round' })).toBeEnabled()
})

test('goes on with the successor when the host disappears during a round', async ({ sit }) => {
  test.setTimeout(240_000)
  const seats = await Promise.all(['a', 'b', 'c', 'd', 'e'].map(sit))
  const [host, ...guests] = pagesOf(seats) as [Page, ...Page[]]
  await gather([host, ...guests], { scatterSeconds: 15 })
  await host.getByRole('button', { name: 'Start the round' }).click()
  await everyone(guests, 'reveal')
  await host.waitForTimeout(REPLICA_MS)
  const secrets: string[] = []
  for (const guest of guests) secrets.push(await secretOf(guest))
  await seats[0]!.leave()

  // The guests join in any order, and the first one takes over.
  const running = (page: Page) => page.getByRole('button', { name: 'Back to lobby' }).isVisible()
  const hosts = async () => (await Promise.all(guests.map(running))).filter(Boolean).length
  await expect.poll(hosts, { timeout: 60_000 }).toBe(1)
  const successor = guests[(await Promise.all(guests.map(running))).indexOf(true)]!
  await everyone(guests, 'playing')
  for (const [i, guest] of guests.entries()) expect((await secretOf(guest)).split('\n')[0]).toBe(secrets[i]!.split('\n')[0])
  await successor.getByText('Players (away: 1)').click()
  await shot(successor, 'successor')
  await successor.getByRole('button', { name: 'Remove' }).click()
  await expect(successor.getByRole('dialog')).toContainText('It counts as a desertion')
  await successor.getByRole('dialog').getByRole('button', { name: 'Remove' }).click()
  await expect(successor.locator('.real-roster li.away')).toHaveCount(0)
})

test('is held by a device that does not play', async ({ sit }) => {
  test.setTimeout(240_000)
  const seats = await Promise.all(['desktop', 'a', 'b', 'c', 'd'].map(sit))
  const [desktop, ...phones] = pagesOf(seats) as [Page, ...Page[]]
  await furnish(desktop, { scatterSeconds: 15 })
  const code = await realHost(desktop, 'Desktop', 'Host without playing')
  await expect(desktop.getByText('without playing it')).toBeVisible()
  await Promise.all(phones.map((phone, i) => join(phone, `Player ${i + 1}`, code)))
  await expect(desktop.locator('.real-roster li')).toHaveCount(4)
  await wearBadges(phones)
  await shot(desktop, 'desktop-lobby')
  await desktop.getByRole('button', { name: 'Start the round' }).click()
  await everyone([desktop, ...phones], 'reveal')
  await expect(desktop.getByRole('button', { name: 'Hold to see my role' })).toHaveCount(0)
  await everyone([desktop, ...phones], 'playing')
  await shot(desktop, 'desktop-round')
  await desktop.getByRole('button', { name: 'Pause' }).click()
  await expect(phones[0]!.getByText('The host asked for a pause.')).toBeVisible()
  await desktop.getByRole('button', { name: 'Resume the game' }).click()
  await everyone([desktop, ...phones], 'scatter')

  await desktop.waitForTimeout(REPLICA_MS)
  const invite = desktop.url()
  // Any address without the game: a blank page has neither storage nor camera.
  await desktop.goto('title.png')
  const running = (page: Page) => page.getByRole('button', { name: 'Back to lobby' }).isVisible()
  await expect.poll(async () => (await Promise.all(phones.map(running))).filter(Boolean).length, { timeout: 60_000 }).toBe(1)
  await desktop.goto(invite)
  await expect(desktop.getByText('This device does not play.')).toBeVisible({ timeout: 60_000 })
  await expect(desktop.getByRole('button', { name: 'Back to lobby' })).toHaveCount(0)
  await shot(desktop, 'desktop-back')
})
