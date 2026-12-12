import { useEffect, useRef, useState } from 'react'
import type { PlayerLink, SessionState } from '../session'
import { Throughput, type LinkRate } from '../throughput'
import { formatRate } from './formatRate'
import './netOverlay.css'

const SAMPLE_MS = 1000

export interface NetOverlayLabels {
  title: string
  none: string
  direct: string
  relayed: string
  hops: (count: number) => string
}

const ENGLISH: NetOverlayLabels = {
  title: 'Network debug',
  none: 'no peer connection',
  direct: 'direct',
  relayed: 'relayed',
  hops: (count) => `${count} hop${count > 1 ? 's' : ''}`,
}

interface Props<S> {
  session: {
    subscribe: (listener: (state: SessionState<S>) => void) => () => void
    links?: () => Promise<PlayerLink[]>
  }
  // Names the players of a snapshot, by player id.
  namesOf?: (snapshot: S) => Record<string, string>
  labels?: NetOverlayLabels
}

export const NetOverlay = <S,>({ session, namesOf, labels = ENGLISH }: Props<S>) => {
  const [rates, setRates] = useState<LinkRate[]>([])
  const [names, setNames] = useState<Record<string, string>>({})
  const throughput = useRef(new Throughput())

  useEffect(() => {
    const unsubscribe = session.subscribe(({ snapshot }) => {
      if (snapshot && namesOf) setNames(namesOf(snapshot))
    })
    const timer = setInterval(async () => {
      const links = (await session.links?.()) ?? []
      setRates(throughput.current.sample(links, performance.now()))
    }, SAMPLE_MS)
    return () => {
      unsubscribe()
      clearInterval(timer)
    }
  }, [session, namesOf])

  return (
    <aside className="p2p-net-overlay" aria-label={labels.title}>
      {rates.length === 0 && <p>{labels.none}</p>}
      {rates.map((rate) => (
        <p key={rate.playerId}>
          <strong>{names[rate.playerId] ?? rate.playerId}</strong> {rate.direct ? labels.direct : labels.relayed}, {labels.hops(rate.hops)} · ↑ {formatRate(rate.sentPerSecond)} · ↓ {formatRate(rate.receivedPerSecond)}
        </p>
      ))}
    </aside>
  )
}
