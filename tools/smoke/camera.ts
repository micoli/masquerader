import type { BrowserContext, Page } from '@playwright/test'
import { QRCodeSVG } from 'qrcode.react'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

// A camera that films a sheet of paper, on which a code can be laid.
export const fakeCamera = (context: BrowserContext): Promise<unknown> =>
  context.addInitScript(() => {
    const paper = document.createElement('canvas')
    paper.width = 640
    paper.height = 640
    const pen = paper.getContext('2d')!
    let code: HTMLImageElement | null = null
    setInterval(() => {
      pen.fillStyle = '#fff'
      pen.fillRect(0, 0, paper.width, paper.height)
      if (code) pen.drawImage(code, 160, 160, 320, 320)
    }, 50)
    Object.assign(window, {
      layCode: async (url: string) => {
        const image = new Image()
        image.src = url
        await image.decode()
        code = image
      },
    })
    navigator.mediaDevices.getUserMedia = async () => paper.captureStream(20)
    navigator.mediaDevices.enumerateDevices = async () => [{ kind: 'videoinput', deviceId: 'paper', label: 'paper', groupId: '' }] as never
  })

export const scanCode = async (page: Page, text: string, button = 'Scan a code'): Promise<void> => {
  const svg = renderToStaticMarkup(createElement(QRCodeSVG, { value: text, level: 'H', marginSize: 4, size: 320 }))
  const url = `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}`
  await page.evaluate((image) => (window as unknown as { layCode: (url: string) => Promise<void> }).layCode(image), url)
  await page.getByRole('button', { name: button }).click()
  await page.getByRole('dialog', { name: 'Scan a code' }).waitFor({ state: 'detached' })
}
