import type { Breadcrumb, Event } from '@sentry/react'

// A rejoin link carries the seat token in its fragment: whoever reads it can take the player's place.
export const withoutFragment = (url: string): string => url.split('#')[0]

const GAME_CODE = /(\/game\/)[^/?#\s"'\\]+/g

// The code of a game is the secret of its room: whoever reads it can join the game.
export const withoutGameCode = (text: string): string => text.replace(GAME_CODE, '$1:code')

const isUrl = (text: string): boolean => /^(https?:)?\/\//.test(text) || text.startsWith('/')

// Every string a Sentry payload carries, whatever the field: the tracing integrations put the page path in names, urls and attributes.
export const scrubDeep = <T>(value: T, seen = new WeakSet<object>()): T => {
  if (typeof value === 'string') return (isUrl(value) ? withoutFragment(withoutGameCode(value)) : withoutGameCode(value)) as T
  if (typeof value !== 'object' || value === null || seen.has(value)) return value
  seen.add(value)
  const record = value as Record<string, unknown>
  for (const key of Object.keys(record)) record[key] = scrubDeep(record[key], seen)
  return value
}

export const scrubEvent = <T extends Event>(event: T): T => scrubDeep(event)

export const scrubBreadcrumb = (breadcrumb: Breadcrumb): Breadcrumb => scrubDeep(breadcrumb)

export const scrubSpan = <T extends object>(span: T): T => scrubDeep(span)

export const scrubLog = <T extends object>(log: T): T => scrubDeep(log)
