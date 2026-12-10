import { describe, expect, it, vi } from 'vitest'
import { MetricWindow } from './metricWindow'

describe('MetricWindow', () => {
  it('reports the average and the maximum, then starts over', () => {
    const report = vi.fn()
    const window = new MetricWindow('frame_ms', 'millisecond', report)
    window.add(10)
    window.add(30)
    window.flush({ role: 'host' })
    expect(report.mock.calls).toEqual([
      ['frame_ms_avg', 20, 'millisecond', { role: 'host' }],
      ['frame_ms_max', 30, 'millisecond', { role: 'host' }],
    ])
    report.mockClear()
    window.flush({ role: 'host' })
    expect(report).not.toHaveBeenCalled()
  })
})
