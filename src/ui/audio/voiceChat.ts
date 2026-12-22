import type { MediaChannel, VoiceRoute } from '../../net/session'

const VOLUME_KEY = 'voiceVolume'
const SPEAKING_LEVEL = 0.02
const SPEAKING_CACHE_MS = 100

interface Tap {
  analyser: AnalyserNode
  source: MediaStreamAudioSourceNode
}

interface Incoming {
  audio: HTMLAudioElement
  tap: Tap | null
}

export interface Speaking {
  self: boolean
  others: string[]
}

// An audio element throws on a volume outside 0..1 or NaN, as a corrupted storage may give.
const clampVolume = (volume: number): number => (Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 1)

const loadVolume = (): number => {
  const saved = localStorage.getItem(VOLUME_KEY)
  return saved === null ? 1 : clampVolume(Number(saved))
}

let samples = new Float32Array(0)

const levelOf = (tap: Tap | null): number => {
  if (!tap) return 0
  const { analyser } = tap
  if (samples.length < analyser.fftSize) samples = new Float32Array(analyser.fftSize)
  analyser.getFloatTimeDomainData(samples)
  let sum = 0
  for (let index = 0; index < analyser.fftSize; index++) sum += samples[index]! * samples[index]!
  return Math.sqrt(sum / analyser.fftSize)
}

// Each listener gets its own copy of the microphone, muted whenever the host says it may not hear it.
export class VoiceChat {
  private mic: MediaStream | null = null
  private micTap: Tap | null = null
  private starting: Promise<void> | null = null
  private cancelled = false
  private context: AudioContext | null = null
  private route: VoiceRoute = { listeners: [], speakers: {} }
  private volume = loadVolume()
  private open = true
  private lastSpeaking: { at: number; value: Speaking } | null = null
  private readonly outgoing = new Map<string, MediaStream>()
  private readonly incoming = new Map<string, Incoming>()
  private readonly blocked = new Set<HTMLAudioElement>()

  constructor(private readonly media: MediaChannel) {
    media.onStream((stream, peerId) => this.receive(stream, peerId))
    window.addEventListener('pointerdown', this.unblock)
    // Safari does not count the start of a touch as a gesture.
    window.addEventListener('pointerup', this.unblock)
    window.addEventListener('keydown', this.unblock)
  }

  get talking(): boolean {
    return !!this.mic
  }

  get listening(): number {
    return this.volume
  }

  // Concurrent calls share one request, and a stop asked meanwhile releases the microphone once granted.
  start(): Promise<void> {
    if (this.mic) return Promise.resolve()
    this.cancelled = false
    this.starting ??= this.openMic().finally(() => (this.starting = null))
    return this.starting
  }

  private async openMic(): Promise<void> {
    const mic = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    })
    if (this.cancelled) return mic.getTracks().forEach((track) => track.stop())
    this.mic = mic
    this.micTap = this.analyse(mic)
    this.apply()
  }

  stop(): void {
    this.cancelled = !!this.starting
    this.outgoing.forEach((stream, peerId) => this.drop(stream, peerId))
    this.outgoing.clear()
    this.mic?.getTracks().forEach((track) => track.stop())
    this.untap(this.micTap)
    this.mic = null
    this.micTap = null
  }

  setRoute(route: VoiceRoute): void {
    this.route = route
    this.apply()
  }

  // Push to talk keeps the microphone ready but only sends it while open.
  setOpen(open: boolean): void {
    this.open = open
    this.apply()
  }

  setVolume(volume: number): void {
    this.volume = clampVolume(volume)
    localStorage.setItem(VOLUME_KEY, String(this.volume))
    this.apply()
  }

  // Read by several polls at once: levels are measured at most every SPEAKING_CACHE_MS.
  speaking(): Speaking {
    const now = performance.now()
    if (this.lastSpeaking && now - this.lastSpeaking.at < SPEAKING_CACHE_MS) return this.lastSpeaking.value
    const value = this.measureSpeaking()
    this.lastSpeaking = { at: now, value }
    return value
  }

  private measureSpeaking(): Speaking {
    const others = [...this.incoming].flatMap(([peerId, { tap }]) => {
      const speaker = this.route.speakers[peerId]
      return speaker && levelOf(tap) > SPEAKING_LEVEL ? [speaker.id] : []
    })
    return { self: this.open && levelOf(this.micTap) > SPEAKING_LEVEL, others }
  }

  dispose(): void {
    this.stop()
    this.incoming.forEach(({ audio, tap }) => {
      audio.srcObject = null
      this.untap(tap)
    })
    this.incoming.clear()
    void this.context?.close()
    window.removeEventListener('pointerdown', this.unblock)
    window.removeEventListener('pointerup', this.unblock)
    window.removeEventListener('keydown', this.unblock)
  }

  private apply(): void {
    const mic = this.mic
    if (mic) {
      this.route.listeners
        .filter((peerId) => !this.outgoing.has(peerId))
        .forEach((peerId) => {
          const copy = mic.clone()
          this.outgoing.set(peerId, copy)
          this.media.addStream(copy, peerId)
        })
    }
    this.outgoing.forEach((stream, peerId) => {
      if (this.route.listeners.includes(peerId)) return
      this.drop(stream, peerId)
      this.outgoing.delete(peerId)
    })
    this.outgoing.forEach((stream, peerId) => {
      const allowed = this.open && this.route.listeners.includes(peerId)
      stream.getAudioTracks().forEach((track) => (track.enabled = allowed))
    })
    this.incoming.forEach(({ audio }, peerId) => (audio.volume = clampVolume((this.route.speakers[peerId]?.volume ?? 0) * this.volume)))
  }

  private receive(stream: MediaStream, peerId: string): void {
    const previous = this.incoming.get(peerId)
    if (previous) {
      previous.audio.srcObject = null
      this.untap(previous.tap)
    }
    const audio = new Audio()
    audio.srcObject = stream
    audio.volume = 0
    audio.play().catch(() => this.blocked.add(audio))
    this.incoming.set(peerId, { audio, tap: this.analyse(stream) })
    this.apply()
  }

  private analyse(stream: MediaStream): Tap | null {
    if (!stream.getAudioTracks().length) return null
    this.context ??= new AudioContext()
    const analyser = this.context.createAnalyser()
    const source = this.context.createMediaStreamSource(stream)
    source.connect(analyser)
    return { analyser, source }
  }

  private untap(tap: Tap | null): void {
    tap?.source.disconnect()
    tap?.analyser.disconnect()
  }

  private drop(stream: MediaStream, peerId: string): void {
    stream.getTracks().forEach((track) => track.stop())
    try {
      this.media.removeStream(stream, peerId)
    } catch {
      // The peer may already be gone.
    }
  }

  // Browsers only let audio start from a user gesture.
  private readonly unblock = () => {
    void this.context?.resume()
    this.blocked.forEach((audio) => void audio.play().catch(() => {}))
    this.blocked.clear()
  }
}
