import type { BrowserContext, WebSocketRoute } from '@playwright/test'
import mqtt, { type Packet } from 'mqtt-packet'

interface Subscriber {
  topics: Set<string>
  send: (packet: Packet) => void
}

const covers = (filter: string, topic: string): boolean => {
  const wanted = filter.split('/')
  const given = topic.split('/')
  const hash = wanted.indexOf('#')
  const depth = hash < 0 ? wanted.length : hash
  return (hash >= 0 || given.length === depth) && wanted.slice(0, depth).every((part, i) => part === '+' || part === given[i])
}

// Just enough of an MQTT broker for the players to find each other without the public ones.
class Broker {
  private readonly subscribers = new Set<Subscriber>()

  attach(socket: WebSocketRoute): void {
    const parser = mqtt.parser()
    const subscriber: Subscriber = { topics: new Set(), send: (packet) => socket.send(Buffer.from(mqtt.generate(packet))) }
    this.subscribers.add(subscriber)
    parser.on('packet', (packet: Packet) => this.receive(subscriber, packet))
    socket.onMessage((data) => void parser.parse(Buffer.from(data as Buffer)))
    socket.onClose(() => void this.subscribers.delete(subscriber))
  }

  private receive(from: Subscriber, packet: Packet): void {
    if (packet.cmd === 'connect') return from.send({ cmd: 'connack', returnCode: 0, reasonCode: 0, sessionPresent: false })
    if (packet.cmd === 'pingreq') return from.send({ cmd: 'pingresp' })
    if (packet.cmd === 'unsubscribe') {
      packet.unsubscriptions.forEach((topic) => from.topics.delete(topic))
      return from.send({ cmd: 'unsuback', messageId: packet.messageId!, granted: [] })
    }
    if (packet.cmd === 'subscribe') {
      packet.subscriptions.forEach(({ topic }) => from.topics.add(topic))
      return from.send({ cmd: 'suback', messageId: packet.messageId!, granted: packet.subscriptions.map(() => 0) })
    }
    if (packet.cmd !== 'publish') return
    if (packet.qos === 1) from.send({ cmd: 'puback', messageId: packet.messageId! })
    const { topic, payload } = packet
    this.subscribers.forEach((subscriber) => {
      if (![...subscriber.topics].some((filter) => covers(filter, topic))) return
      subscriber.send({ cmd: 'publish', topic, payload, qos: 0, dup: false, retain: false })
    })
  }
}

const brokers = new Map<string, Broker>()

// Answers in place of each public relay the game connects to.
export const relayLocally = (context: BrowserContext): Promise<void> =>
  context.routeWebSocket(/^wss?:/, (socket) => {
    const broker = brokers.get(socket.url()) ?? new Broker()
    brokers.set(socket.url(), broker)
    broker.attach(socket)
  })
