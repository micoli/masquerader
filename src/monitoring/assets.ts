import * as Sentry from '@sentry/react'

interface Batch {
  span: Sentry.Span
  pending: number
}

let batch: Batch | null = null

// Models load lazily from many places: those loading together are grouped under one span.
export const traceAsset = <T>(name: string, load: () => Promise<T>): Promise<T> => {
  batch ??= { span: Sentry.startInactiveSpan({ name: 'load assets', op: 'game.assets', forceTransaction: true }), pending: 0 }
  const current = batch
  current.pending++
  return Sentry.withActiveSpan(current.span, () => Sentry.startSpan({ name, op: 'resource.glb' }, load)).finally(() => {
    if (--current.pending > 0) return
    current.span.end()
    if (batch === current) batch = null
  })
}
