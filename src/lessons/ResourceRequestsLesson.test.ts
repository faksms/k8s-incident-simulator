import { describe, expect, it } from 'vitest'
import { observePressure } from './ResourceRequestsLesson'

describe('resource pressure observations', () => {
  it('records only the outcomes actually shown, not pending or invalid configurations', () => {
    const initial = { throttle: false, oom: false }
    expect(observePressure(initial, 'Running')).toEqual(initial)
    expect(observePressure(initial, 'Pending')).toEqual(initial)
    expect(observePressure(initial, 'Invalid')).toEqual(initial)
    const throttled = observePressure(initial, 'Throttled')
    expect(throttled).toEqual({ throttle: true, oom: false })
    expect(observePressure(throttled, 'OOMKilled')).toEqual({ throttle: true, oom: true })
  })
})
