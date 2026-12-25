import { type APIResponse, type Browser, type BrowserContext, test as base, expect, type Page } from '@playwright/test'
import { fakeCamera } from './camera'
import { relayLocally } from './relay'

// What broke in any page of the test, whoever it belongs to.
type Faults = string[]

// Page addresses of games are served by 404.html, and a sound without a file falls back on a tune.
const isExpected = (url: string, site: string): boolean => /^(game|audio)\//.test(url.slice(site.length))

const watch = (page: Page, who: string, site: string, faults: Faults): void => {
  page.on('pageerror', (error) => faults.push(`${who}: ${error.message}`))
  page.on('response', (response) => {
    const url = response.url()
    if (response.status() < 400 || !url.startsWith(site) || isExpected(url, site)) return
    faults.push(`${who}: ${response.status()} ${url}`)
  })
}

// Seats share what they download, like phones that already visited the game: only the first one waits for the models.
const downloads = new Map<string, Promise<{ response: APIResponse; body: Buffer }>>()

const shareDownloads = (context: BrowserContext, site: string): Promise<unknown> =>
  context.route(
    (url) => /^(assets|models)\//.test(url.href.slice(site.length)) && url.href.startsWith(site),
    async (route) => {
      const url = route.request().url()
      const download = downloads.get(url) ?? route.fetch().then(async (response) => ({ response, body: await response.body() }))
      downloads.set(url, download)
      try {
        await route.fulfill(await download)
      } catch {
        downloads.delete(url)
        await route.abort().catch(() => {})
      }
    },
  )

export interface Seat {
  page: Page
  leave: () => Promise<void>
}

type Sit = (who: string) => Promise<Seat>

const seatIn = async (browser: Browser, who: string, site: string, faults: Faults): Promise<Seat> => {
  const context = await browser.newContext()
  const page = await context.newPage()
  watch(page, who, site, faults)
  await fakeCamera(context)
  if (process.env.SMOKE_LOCAL) await relayLocally(context)
  await shareDownloads(context, site)
  // The music is megabytes that every seat would download again.
  await context.route('**/audio/music/**', (route) => route.abort())
  return { page, leave: () => context.close() }
}

// Each seat has its own storage, as on a separate device.
export const test = base.extend<{ sit: Sit }>({
  sit: async ({ browser, baseURL }, use) => {
    const faults: Faults = []
    const seats: Seat[] = []
    await use(async (who) => {
      const seat = await seatIn(browser, who, baseURL!, faults)
      seats.push(seat)
      return seat
    })
    await Promise.all(seats.map((seat) => seat.leave()))
    expect(faults, 'errors raised by the pages').toEqual([])
  },
})

export const screen = (page: Page, phase: string) => page.locator(`section[data-phase="${phase}"]`)

export const host = async (page: Page, name: string): Promise<string> => {
  await page.goto('', { waitUntil: 'domcontentloaded' })
  await page.getByRole('textbox', { name: 'Nickname' }).fill(name)
  // The second one creates a real-life game.
  await page.getByRole('button', { name: 'Create', exact: true }).first().click()
  await expect(screen(page, 'lobby')).toBeVisible()
  return page.url().split('/').pop()!
}

export const realHost = async (page: Page, name: string): Promise<string> => {
  await page.goto('', { waitUntil: 'domcontentloaded' })
  await page.getByRole('textbox', { name: 'Nickname' }).fill(name)
  await page.locator('.home-card', { hasText: 'Real-life game' }).getByRole('button').click()
  await expect(screen(page, 'lobby')).toBeVisible()
  return page.url().split('/').pop()!
}

export const join = async (page: Page, name: string, code: string): Promise<void> => {
  await page.goto('', { waitUntil: 'domcontentloaded' })
  await page.getByRole('textbox', { name: 'Nickname' }).fill(name)
  await page.getByRole('textbox', { name: 'Game code' }).fill(code)
  await page.getByRole('button', { name: 'Join', exact: true }).click()
  await expect(screen(page, 'lobby')).toBeVisible({ timeout: 60_000 })
}

export const addBots = async (page: Page, count: number): Promise<void> => {
  for (let i = 0; i < count; i++) await page.getByRole('button', { name: 'Add a bot' }).click()
}

export const start = async (page: Page): Promise<void> => {
  await page.getByRole('button', { name: 'Start the round' }).click()
  await expect(screen(page, 'playing')).toBeVisible()
}

export { expect }
