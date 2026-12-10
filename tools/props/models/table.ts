import { candle, table } from '../kit.ts'

export const candleTable = () => [...table(0.85, 0.85), ...candle(0, 0, 0.57)]
