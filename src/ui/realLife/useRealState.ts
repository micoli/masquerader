import { useEffect, useState } from 'react'
import type { RealSession, RealSessionState } from '../../net/realProtocol'

const EMPTY: RealSessionState = { snapshot: null, error: null }

// The host publishes at every tick, mostly the same thing.
export const useRealState = (session: RealSession): RealSessionState => {
  const [state, setState] = useState(EMPTY)

  useEffect(() => {
    let last = ''
    const show = (next: RealSessionState) => {
      const serialized = JSON.stringify(next)
      if (serialized === last) return
      last = serialized
      setState(next)
    }
    if (session.latest?.snapshot) show(session.latest)
    return session.subscribe(show)
  }, [session])

  return state
}
