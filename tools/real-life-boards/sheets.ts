import { QRCodeSVG } from 'qrcode.react'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Labels, Language } from './labels.ts'

export interface Codes {
  badges: string[]
  stations: string[]
  emergency: string
  boilerA: string
  boilerB: string
  communications: string
}

const STYLE = `
@page { size: A4 portrait; margin: 0 }
* { box-sizing: border-box; margin: 0 }
body { font-family: Helvetica, Arial, sans-serif; color: #000 }
.page { width: 210mm; height: 297mm; display: grid; break-after: page; overflow: hidden }
.page:last-child { break-after: auto }
.badges { grid-template-rows: repeat(2, 1fr) }
.stations { grid-template: repeat(2, 1fr) / repeat(2, 1fr) }
.card { outline: 0.2mm dashed #999; display: flex; align-items: center; justify-content: center }
.badge { gap: 8mm }
.badge svg { width: 128mm; height: 128mm }
.badge strong { font-size: 40mm; width: 52mm; text-align: center; letter-spacing: -2mm }
.ghost { font-size: 30mm; font-weight: bold; background: #ddd; print-color-adjust: exact }
.station { flex-direction: column; gap: 2mm; text-align: center }
.station svg { width: 92mm; height: 92mm }
.station h2 { font-size: 7.5mm }
.station p { font-size: 4.5mm }
`

const qr = (value: string): string => renderToStaticMarkup(createElement(QRCodeSVG, { value, level: 'H', marginSize: 4, size: 512 }))

const chunks = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size))

const page = (kind: string, cards: string[]): string => `<section class="page ${kind}">${cards.join('')}</section>`

const document = (language: Language, title: string, pages: string[]): string =>
  `<!doctype html><html lang="${language}"><meta charset="utf-8"><title>${title}</title><style>${STYLE}</style><body>${pages.join('')}</body></html>`

const station = (id: string, title: string, hint: string): string =>
  `<div class="card station">${qr(`mq:s:${id}`)}<h2>${title}</h2><p>${hint}</p></div>`

// Each page of badges is followed by its reverse, so that a duplex print gives badges a ghost can turn over.
export const badgeSheets = ({ badges }: Codes, labels: Labels, language: Language): string => {
  const fronts = badges.map((id, i) => `<div class="card badge">${qr(`mq:p:${id}`)}<strong>${i + 1}</strong></div>`)
  const reverse = page('badges', Array<string>(2).fill(`<div class="card ghost">${labels.ghost}</div>`))
  return document(
    language,
    labels.badges,
    chunks(fronts, 2).flatMap((cards) => [page('badges', cards), reverse]),
  )
}

export const stationSheets = (codes: Codes, labels: Labels, language: Language): string => {
  const cards = [
    station(codes.emergency, labels.emergency, labels.emergencyHint),
    station(codes.communications, labels.communications, labels.communicationsHint),
    station(codes.boilerA, labels.boilerA, labels.boilerHint),
    station(codes.boilerB, labels.boilerB, labels.boilerHint),
    ...codes.stations.map((id, i) => station(id, `${labels.station} ${i + 1}`, `${labels.room} : ____________________`)),
  ]
  return document(
    language,
    labels.stations,
    chunks(cards, 4).map((group) => page('stations', group)),
  )
}
