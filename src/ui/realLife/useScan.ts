import { useCallback, useEffect, useRef, useState } from 'react'
import type { RealSession, RealSessionState } from '../../net/realProtocol'
import { readCode } from '../../shared/realLife/codes'
import type { ScanAnswer } from '../../shared/realLife/types'

export type ScanStatus = 'idle' | 'waiting' | 'offline' | ScanAnswer

const LOST_MS = 5000
const SHOWN_MS = 4000

export interface Scan {
  status: ScanStatus
  send: (text: string) => void
  dismiss: () => void
}

// A scan is sent at once or not at all: one that waited for the connection could kill much later.
export const useScan = (session: RealSession, { snapshot, error }: RealSessionState): Scan => {
  const [status, setStatus] = useState<ScanStatus>('idle')
  const answered = snapshot?.scan?.id ?? 0
  const expected = useRef<number | null>(null)
  const answer = snapshot?.scan?.answer

  useEffect(() => {
    if (expected.current === null || answered < expected.current || !answer) return
    expected.current = null
    setStatus(answer)
  }, [answered, answer])

  useEffect(() => {
    if (status === 'idle') return
    const waiting = status === 'waiting'
    const timer = setTimeout(
      () => {
        expected.current = null
        setStatus(waiting ? 'offline' : 'idle')
      },
      waiting ? LOST_MS : SHOWN_MS,
    )
    return () => clearTimeout(timer)
  }, [status])

  const send = useCallback(
    (text: string) => {
      const cut = !!error || (!session.controls && !navigator.onLine)
      if (cut) return setStatus('offline')
      expected.current = answered + 1
      setStatus('waiting')
      // The host learns nothing of a code that is not of the game.
      session.act({ kind: 'scan', text: readCode(text) ? text : '' })
    },
    [session, error, answered],
  )

  const dismiss = useCallback(() => setStatus('idle'), [])

  return { status, send, dismiss }
}
