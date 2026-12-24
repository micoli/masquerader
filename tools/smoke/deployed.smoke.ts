import { addBots, expect, host, join, screen, start, test } from './table'

// Starting a round does not count as an event to replicate: it is copied and saved with the next regular replica.
const REPLICA_MS = 11_000

test('serves the expected release', async ({ request }) => {
  const home = await (await request.get('')).text()
  const script = home.match(/src="([^"]+\/index-[^"]+\.js)"/)?.[1]
  expect(script).toBeTruthy()
  const bundle = await (await request.get(script!)).text()
  const expected = process.env.SMOKE_RELEASE
  test.skip(!expected, 'SMOKE_RELEASE is not set')
  expect(bundle.includes(expected!.slice(0, 12)), `release ${expected} in ${script}`).toBe(true)
})

test('opens a tutorial lesson', async ({ sit }) => {
  const { page } = await sit('player')
  await page.goto('', { waitUntil: 'domcontentloaded' })
  await page.getByRole('region', { name: 'Tutorial' }).getByRole('button', { name: 'Start' }).first().click()
  await expect(screen(page, 'playing')).toBeVisible()
  await expect(page.locator('.viewport canvas').first()).toBeVisible()
})

test('plays a round with a guest: meeting, vote, reload, back to the lobby', async ({ sit }) => {
  const { page: hosting } = await sit('host')
  const { page: guest } = await sit('guest')
  const code = await host(hosting, 'Smoke host')
  await join(guest, 'Smoke guest', code)
  await expect(hosting.locator('.players')).toContainText('Smoke guest')
  await addBots(hosting, 4)
  await start(hosting)
  await expect(screen(guest, 'playing')).toBeVisible()

  // The bell is a few steps away, up and to the left; a body reported first calls a meeting just as well.
  await Promise.all(['ArrowLeft', 'ArrowUp'].map((key) => hosting.keyboard.down(key)))
  await hosting.waitForTimeout(300)
  await Promise.all(['ArrowLeft', 'ArrowUp'].map((key) => hosting.keyboard.up(key)))
  const meeting = screen(hosting, 'meeting')
  const bell = hosting.getByRole('button', { name: 'Ring the bell' })
  await expect(bell.or(meeting)).toBeVisible()
  if (await bell.isVisible()) await bell.click()
  await expect(meeting).toBeVisible()
  await expect(screen(guest, 'meeting')).toBeVisible()

  await Promise.all([hosting, guest].map((page) => page.locator('.vote-bar .skip-button').click({ timeout: 40_000 })))
  await expect(hosting.locator('section.screen:not([data-phase="meeting"])')).toBeVisible({ timeout: 60_000 })

  await guest.reload()
  await expect(guest.locator('section.screen[data-phase]')).toBeVisible({ timeout: 60_000 })
  await expect(guest.locator('.roster, .end-screen').first()).toContainText('Smoke guest')

  await hosting.getByRole('button', { name: 'Back to lobby' }).first().click()
  const confirm = hosting.getByRole('dialog').getByRole('button', { name: 'Back to lobby' })
  if (await confirm.isVisible()) await confirm.click()
  await expect(screen(guest, 'lobby')).toBeVisible()
})

test('hands the round over to the successor when the host disappears', async ({ sit }) => {
  const { page: hosting, leave } = await sit('host')
  const { page: guest } = await sit('guest')
  const code = await host(hosting, 'Smoke host')
  await join(guest, 'Smoke guest', code)
  await addBots(hosting, 4)
  await hosting.getByRole('tab', { name: 'Game' }).click()
  const takeover = hosting.getByRole('switch', { name: 'Host takeover' })
  await takeover.click()
  await expect(takeover).toBeChecked()
  await start(hosting)
  await expect(guest.getByLabel('Takes over if the host disappears')).toBeVisible()
  await guest.waitForTimeout(REPLICA_MS)
  await leave()
  // Only a host can take everyone back to the lobby.
  await expect(guest.getByRole('button', { name: 'Back to lobby' }).first()).toBeVisible({ timeout: 60_000 })
})

test('resumes the saved game of a host who comes back', async ({ sit }) => {
  const { page: hosting } = await sit('host')
  const { page: guest } = await sit('guest')
  const code = await host(hosting, 'Smoke host')
  await join(guest, 'Smoke guest', code)
  await addBots(hosting, 4)
  await start(hosting)
  await expect(screen(guest, 'playing')).toBeVisible()
  await guest.waitForTimeout(REPLICA_MS)
  await hosting.reload()
  await hosting.getByRole('button', { name: 'Resume the game' }).click({ timeout: 40_000 })
  await expect(hosting.locator('.roster')).toContainText('Smoke host')
  await expect(guest.locator('.notice')).toBeHidden({ timeout: 60_000 })
  await expect(guest.locator('.roster')).toContainText('Smoke guest')
})
