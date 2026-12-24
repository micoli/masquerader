import { describe, expect, it } from 'vitest'
import { BADGES, badgeText, readCode, STATION_IDS, stationText } from './codes'

describe('codes of the printed boards', () => {
  it('tells badges and stations apart, with the number printed on them', () => {
    expect(readCode(badgeText(BADGES[6]!))).toEqual({ family: 'badge', id: BADGES[6], number: 7 })
    expect(readCode(stationText(STATION_IDS[2]!))).toMatchObject({ family: 'station', mark: 'station', number: 3 })
    expect(STATION_IDS.map((id) => readCode(stationText(id))).filter((code) => code?.family === 'station' && !code.number)).toHaveLength(4)
  })

  it('refuses anything else, a badge read as a station included', () => {
    const rejoin = 'https://micoli.github.io/masquerader/game/ABC234?join#seat=1-2-3-4'
    const strangers = ['', 'mq:s:', 'mq:p:nobody', stationText(BADGES[0]!), badgeText(STATION_IDS[0]!), rejoin, null, 12]
    strangers.forEach((text) => expect(readCode(text)).toBeNull())
  })

  it('prints nothing a stranger could understand: no name, number, use nor address', () => {
    const texts = [...BADGES.map(badgeText), ...STATION_IDS.map(stationText)]
    texts.forEach((text) => expect(text).toMatch(/^mq:[ps]:[a-z0-9]{6}$/))
    expect(new Set(texts.map((text) => text.slice(5))).size).toBe(36)
  })

  it('never changes, since boards are printed', () => {
    expect([...BADGES, ...STATION_IDS].join(' ')).toMatchInlineSnapshot(
      `"pr8szu ckns2n rbgnbq 2bgfyp 2r75aq 2cywxc yh9pfd 4tfy3s c48xge hapu77 j2wupa qk65s3 z477n9 wq6mpu 6dek6q u8gdj7 bbnkc3 2s8jst hyydpe kvsm28 jszws7 j63f7d 7y9fh9 kdy44m estq8r tusx4k m46va4 ngz5xh xuu97k 6gudsf rp83hw fp2e8c r66hus ek8ax8 t2f3nf yqu8ja"`,
    )
  })
})
