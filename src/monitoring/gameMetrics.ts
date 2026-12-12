import { MetricWindow, type MetricAttributes } from './metricWindow'

const FLUSH_INTERVAL_MS = 60_000
// Longer gaps are a hidden tab or a sleeping device, not a slow frame.
const MAX_FRAME_MS = 1000

const frames = new MetricWindow('frame_ms', 'millisecond')
const ticks = new MetricWindow('host_tick_ms', 'millisecond')
const latencies = new MetricWindow('host_rtt_ms', 'millisecond')
const sendRates = new MetricWindow('send_rate_hz', 'none')
let describe: () => MetricAttributes = () => ({})

export const recordFrame = (ms: number): void => {
  if (ms > 0 && ms < MAX_FRAME_MS) frames.add(ms)
}

export const measureTick = (tick: () => void): void => {
  const start = performance.now()
  tick()
  ticks.add(performance.now() - start)
}

export const recordLatency = (ms: number): void => latencies.add(ms)

export const recordSendRate = (hz: number): void => sendRates.add(hz)

export const describeMetrics = (describeGame: () => MetricAttributes): void => {
  describe = describeGame
}

const flush = (): void => {
  const attributes = describe()
  frames.flush(attributes)
  ticks.flush(attributes)
  latencies.flush(attributes)
  sendRates.flush(attributes)
}

export const installGameMetrics = (): void => {
  setInterval(flush, FLUSH_INTERVAL_MS)
  addEventListener('pagehide', flush)
}
