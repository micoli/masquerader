import type { MediaChannel, VoiceRoute } from '../../net/session'

const VOLUME_KEY = 'voiceVolume'
const SPEAKING_LEVEL = 0.02
const SPEAKING_CACHE_MS = 100

interface Incoming {
  audio: HTMLAudioElement
  analyser: AnalyserNode | null
}

export interface Speaking {
  self: boolean
  others: string[]
}

const loadVolume = (): number => {
  const saved = localStorage.getItem(VOLUME_KEY)
  return saved === null ? 1 : Number(saved)
}

const levelOf = (analyser: AnalyserNode | null): number => {
  if (!analyser) return 0
  const samples = new Float32Array(analyser.fftSize)
  analyser.getFloatTimeDomainData(samples)
  return Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length)
}

// Each listener gets its own copy of the microphone, muted whenever the host says it may not hear it.
export class VoiceChat {
  private mic: MediaStream | null = null
  private micAnalyser: AnalyserNode | null = null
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
    window.addEventListener('keydown', this.unblock)
  }

  get talking(): boolean {
    return !!this.mic
  }

  get listening(): number {
    return this.volume
  }

  async start(): Promise<void> {
    if (this.mic) return
    this.mic = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    })
    this.micAnalyser = this.analyse(this.mic)
    this.apply()
  }

  stop(): void {
    this.outgoing.forEach((stream, peerId) => this.drop(stream, peerId))
    this.outgoing.clear()
    this.mic?.getTracks().forEach((track) => track.stop())
    this.mic = null
    this.micAnalyser = null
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
    this.volume = volume
    localStorage.setItem(VOLUME_KEY, String(volume))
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
    const others = [...this.incoming].flatMap(([peerId, { analyser }]) => {
      const speaker = this.route.speakers[peerId]
      return speaker && levelOf(analyser) > SPEAKING_LEVEL ? [speaker.id] : []
    })
    return { self: this.open && levelOf(this.micAnalyser) > SPEAKING_LEVEL, others }
  }

  dispose(): void {
    this.stop()
    this.incoming.forEach(({ audio }) => (audio.srcObject = null))
    this.incoming.clear()
    void this.context?.close()
    window.removeEventListener('pointerdown', this.unblock)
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
      const allowed = this.open && this.route.listeners.includes(peerId)
      stream.getAudioTracks().forEach((track) => (track.enabled = allowed))
    })
    this.incoming.forEach(({ audio }, peerId) => (audio.volume = (this.route.speakers[peerId]?.volume ?? 0) * this.volume))
  }

  private receive(stream: MediaStream, peerId: string): void {
    const previous = this.incoming.get(peerId)
    if (previous) previous.audio.srcObject = null
    const audio = new Audio()
    audio.srcObject = stream
    audio.volume = 0
    audio.play().catch(() => this.blocked.add(audio))
    this.incoming.set(peerId, { audio, analyser: this.analyse(stream) })
    this.apply()
  }

  private analyse(stream: MediaStream): AnalyserNode | null {
    if (!stream.getAudioTracks().length) return null
    this.context ??= new AudioContext()
    const analyser = this.context.createAnalyser()
    this.context.createMediaStreamSource(stream).connect(analyser)
    return analyser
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
