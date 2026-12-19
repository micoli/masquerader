import type { Event } from '@sentry/react'
import { describe, expect, it } from 'vitest'
import { scrubBreadcrumb, scrubDeep, scrubEvent, withoutFragment, withoutGameCode } from './scrub'

describe('scrub', () => {
  it('drops the seat token of a rejoin link', () => {
    expect(withoutFragment('https://x.io/game/ABCDEF?join#seat=secret')).toBe('https://x.io/game/ABCDEF?join')
  })

  it('keeps a url without fragment', () => {
    expect(withoutFragment('https://x.io/')).toBe('https://x.io/')
  })

  it('hides the code of a game wherever a path shows it', () => {
    expect(withoutGameCode('/game/ABCDEF')).toBe('/game/:code')
    expect(withoutGameCode('https://x.io/base/game/ABCDEF/?join')).toBe('https://x.io/base/game/:code/?join')
    expect(withoutGameCode('GET /game/ABCDEF 200')).toBe('GET /game/:code 200')
  })

  it('scrubs the request url and the transaction name of an event', () => {
    const event = scrubEvent<Event>({
      transaction: '/game/ABCDEF',
      request: { url: 'https://x.io/game/ABCDEF?join#seat=secret' },
      contexts: {
        trace: { trace_id: 't', span_id: 's', data: { 'url.path': '/game/ABCDEF', 'url.full': 'https://x.io/game/ABCDEF#seat=a' } },
      },
      spans: [{ description: 'navigation /game/ABCDEF' }],
    } as unknown as Event)
    expect(JSON.stringify(event)).not.toMatch(/ABCDEF|secret|seat=a/)
    expect(event.request?.url).toBe('https://x.io/game/:code?join')
  })

  it('scrubs navigation breadcrumbs', () => {
    const breadcrumb = scrubBreadcrumb({ category: 'navigation', data: { from: '/#seat=a', to: '/game/X1Y2Z3?join#seat=b' } })
    expect(breadcrumb.data).toEqual({ from: '/', to: '/game/:code?join' })
  })

  it('leaves other values alone and survives cycles', () => {
    const value: Record<string, unknown> = { count: 3, note: 'a # b', flag: true, nothing: null }
    value.self = value
    expect(scrubDeep(value)).toMatchObject({ count: 3, note: 'a # b', flag: true, nothing: null })
  })
})
