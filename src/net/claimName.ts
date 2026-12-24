import { cleanName } from '../shared/core/worldIdentity'
import type { Session } from './session'

// A returning guest gets their seat back under the name it had; the one they just typed wins.
export const claimName = (session: Session, name: string) => {
  const stop = session.subscribe(({ snapshot }) => {
    if (!snapshot) return
    stop()
    const self = snapshot.roster.find((player) => player.id === snapshot.selfId)
    if (self && self.name !== cleanName(name)) session.act({ kind: 'rename', name })
  })
}
