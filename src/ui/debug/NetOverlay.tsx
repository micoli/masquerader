import { useEffect, useRef, useState } from 'react'
import type { Session } from '../../net/session'
import { Throughput, type LinkRate } from '../../net/throughput'
import { formatRate } from './formatRate'

const SAMPLE_MS = 1000

interface Props {
  session: Session
}

export const NetOverlay = ({ session }: Props) => {
  const [rates, setRates] = useState<LinkRate[]>([])
  const [names, setNames] = useState<Record<string, string>>({})
  const throughput = useRef(new Throughput())

  useEffect(() => {
    const unsubscribe = session.subscribe(({ snapshot }) => {
      if (!snapshot) return
      setNames(Object.fromEntries(snapshot.roster.map((player) => [player.id, player.name])))
    })
    const timer = setInterval(async () => {
      const links = (await session.links?.()) ?? []
      setRates(throughput.current.sample(links, performance.now()))
    }, SAMPLE_MS)
    return () => {
      unsubscribe()
      clearInterval(timer)
    }
  }, [session])

  return (
    <aside className="net-overlay" aria-label="Network debug">
      {rates.length === 0 && <p>no peer connection</p>}
      {rates.map((rate) => (
        <p key={rate.playerId}>
          <strong>{rate.playerId === 'host' ? 'host' : (names[rate.playerId] ?? rate.playerId)}</strong> {rate.direct ? 'direct' : 'relayed'},{' '}
          {rate.hops} hop{rate.hops > 1 ? 's' : ''} · ↑ {formatRate(rate.sentPerSecond)} · ↓ {formatRate(rate.receivedPerSecond)}
        </p>
      ))}
    </aside>
  )
}
