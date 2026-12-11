import { describe, expect, it } from 'vitest'
import { livenessProbeResult, nextProbeStage, probeExerciseComplete } from './ProbesLesson'

describe('probe sequence', () => {
  it('does not advance through failed startup or readiness gates', () => {
    expect(nextProbeStage(1, true, false, false)).toBe(1)
    expect(nextProbeStage(1, false, false, false)).toBe(2)
    expect(nextProbeStage(3, false, true, false)).toBe(3)
    expect(nextProbeStage(3, false, false, false)).toBe(4)
  })

  it('only enters the restart branch on liveness failure', () => {
    expect(nextProbeStage(7, false, false, false)).toBe(6)
    expect(nextProbeStage(7, false, false, true)).toBe(8)
    expect(nextProbeStage(10, false, false, true)).toBe(0)
  })

  it('shows liveness enabled after startup, even while readiness is being checked', () => {
    expect(livenessProbeResult(1, false, false)).toBe('GATED')
    expect(livenessProbeResult(2, true, false)).toBe('ENABLED')
    expect(livenessProbeResult(3, true, false)).toBe('ENABLED')
    expect(livenessProbeResult(7, true, true)).toBe('FAIL')
  })

  it('requires all failure branches and the restart before completing the exercise', () => {
    const all = new Set(['startup', 'readiness', 'liveness'])
    expect(probeExerciseComplete(all, false)).toBe(false)
    expect(probeExerciseComplete(new Set(['startup', 'liveness']), true)).toBe(false)
    expect(probeExerciseComplete(all, true)).toBe(true)
  })
})
