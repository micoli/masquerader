import * as Sentry from '@sentry/react'
import type { GameSession } from '../net/gameSession'
import type { SessionState } from '../net/session'
import { isRealSnapshot } from '../shared/realLife/types'
import { device, gameAttributes } from './gameAttributes'
import { describeMetrics, recordLatency, recordSendRate } from './gameMetrics'
import { usageOf } from './realUsage'
import { RoundWatcher } from './roundWatcher'

const LATENCY_EVERY_MS = 10_000

// Follows one game from this device: error tags, usage records, join and host migration spans.
export const watchSession = (session: GameSession, hosted: boolean, resumed = false): (() => void) => {
  const rounds = new RoundWatcher((event, attributes) => Sentry.logger.info(event, attributes))
  const deviceKind = device()
  let attributes: Record<string, string> = { role: hosted ? 'host' : 'guest', device: deviceKind }
  let joining: Sentry.Span | null = hosted ? null : Sentry.startInactiveSpan({ name: 'join game', op: 'game.join', forceTransaction: true })
  let migration: Sentry.Span | null = null

  Sentry.setTags(attributes)
  describeMetrics(() => attributes)
  if (hosted) Sentry.logger.info(resumed ? 'game.resumed' : 'game.hosted', { device: deviceKind })

  const endJoining = (status: string) => {
    joining?.setAttribute('outcome', status)
    joining?.end()
    joining = null
  }

  const endMigration = (outcome: string) => {
    migration?.setAttribute('outcome', outcome)
    migration?.end()
    migration = null
  }

  const follow = ({ snapshot: received, error }: SessionState) => {
    const snapshot = isRealSnapshot(received) ? usageOf(received) : received
    if (error && error !== 'hostAway') endJoining(error)
    if (error === 'hostAway')
      migration ??= Sentry.startInactiveSpan({ name: 'host migration', op: 'game.migration', forceTransaction: true })
    if (error === 'hostLeft') endMigration('lost')
    if (!snapshot || error) return
    endJoining('joined')
    endMigration(session.hosting ? 'promoted' : 'resumed')
    attributes = { ...gameAttributes(snapshot, session.hosting), device: deviceKind }
    Sentry.setTags(attributes)
    if (!session.hosting) return rounds.forget()
    rounds.observe(snapshot, !hosted)
  }

  const unsubscribe = session.subscribe(follow)
  const latency = setInterval(() => {
    void session.latency().then((ms) => ms !== null && recordLatency(ms))
    session.sendRates().forEach(recordSendRate)
  }, LATENCY_EVERY_MS)
  const leave = () => {
    if (session.hosting) rounds.leave()
  }
  addEventListener('pagehide', leave)

  return () => {
    unsubscribe()
    clearInterval(latency)
    removeEventListener('pagehide', leave)
    leave()
    endJoining('left')
    endMigration('left')
  }
}
