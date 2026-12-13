export const FREQUENCIES = [1, 2, 3, 4]
export const AMPLITUDES = [0.25, 0.5, 0.75, 1]
export const PHASES = [0, 90, 180, 270]

// Each field is the index of the selected value of its indicator.
export interface Signal {
  frequency: number
  amplitude: number
  phase: number
}

export type Indicator = keyof Signal

export const INDICATORS: Indicator[] = ['frequency', 'amplitude', 'phase']

const VALUES: Record<Indicator, number[]> = { frequency: FREQUENCIES, amplitude: AMPLITUDES, phase: PHASES }

export const cycle = (signal: Signal, indicator: Indicator): Signal => ({
  ...signal,
  [indicator]: (signal[indicator] + 1) % VALUES[indicator].length,
})

export const matches = (a: Signal, b: Signal): boolean => INDICATORS.every((indicator) => a[indicator] === b[indicator])

// A start that differs from the target on every indicator, so each button has to be used.
export const randomPuzzle = (random: () => number = Math.random): { target: Signal; start: Signal } => {
  const pick = (indicator: Indicator) => Math.floor(random() * VALUES[indicator].length)
  const target = { frequency: pick('frequency'), amplitude: pick('amplitude'), phase: pick('phase') }
  const start = { ...target }
  for (const indicator of INDICATORS) {
    const size = VALUES[indicator].length
    start[indicator] = (target[indicator] + 1 + Math.floor(random() * (size - 1))) % size
  }
  return { target, start }
}

// Heights from -1 to 1 over one screen width; a positive offset (in screen widths) moves the signal to the right.
export const trace = (signal: Signal, count: number, offset = 0): number[] => {
  const frequency = FREQUENCIES[signal.frequency]!
  const amplitude = AMPLITUDES[signal.amplitude]!
  const phase = (PHASES[signal.phase]! * Math.PI) / 180
  return Array.from({ length: count }, (_, i) => amplitude * Math.sin(2 * Math.PI * frequency * (i / (count - 1) - offset) + phase))
}

export const valueLabel = (indicator: Indicator, signal: Signal): string => {
  const value = VALUES[indicator][signal[indicator]]!
  if (indicator === 'frequency') return `${value} Hz`
  if (indicator === 'amplitude') return `${value * 100} %`
  return `${value}°`
}
