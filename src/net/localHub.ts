import type { Message, Transport, TransportHandlers } from './transport'

export class LocalHub {
  latencyMs = 0
  private readonly peers = new Map<string, TransportHandlers>()

  connect(id: string): Transport {
    return {
      selfId: () => Promise.resolve(id),
      listen: (handlers) => {
        this.peers.forEach((other, otherId) => {
          this.deliver(() => other.peerJoin(id))
          this.deliver(() => handlers.peerJoin(otherId))
        })
        this.peers.set(id, handlers)
      },
      send: (message, target) => this.send(id, message, target),
      leave: () => {
        if (!this.peers.delete(id)) return
        this.peers.forEach((other) => this.deliver(() => other.peerLeave(id)))
      },
    }
  }

  private send(from: string, message: Message, target?: string): void {
    this.peers.forEach((handlers, id) => {
      if (id === from || (target && target !== id)) return
      const copy = structuredClone(message)
      this.deliver(() => handlers.message(copy, from))
    })
  }

  private deliver(task: () => void): void {
    setTimeout(task, this.latencyMs)
  }
}
