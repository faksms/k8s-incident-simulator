import { describe, expect, it } from 'vitest'
import { initialDiagnosis, updateApiExample, updateStatefulExample, workloadDiagnosisReducer } from './FoundationLabs'

describe('foundation examples', () => {
  it('keeps the same claim data when a StatefulSet Pod is replaced', () => {
    const written = updateStatefulExample({ generation: 1, records: 0 }, 'write')
    expect(updateStatefulExample(written, 'replace')).toEqual({ generation: 2, records: 1 })
  })
  it('keeps API acceptance separate from readiness', () => {
    const initial = { desired: 3, ready: 0, accepted: false }
    expect(updateApiExample(initial, 'reconcile')).toEqual(initial)
    const accepted = updateApiExample(initial, 'apply')
    expect(accepted.ready).toBe(0)
    expect(updateApiExample(accepted, 'reconcile').ready).toBe(1)
  })
  it('requires an updated setting and a replacement before the example can be verified', () => {
    expect(workloadDiagnosisReducer(initialDiagnosis, { type: 'restart' }).restarted).toBe(false)
    expect(workloadDiagnosisReducer(initialDiagnosis, { type: 'verify' }).verified).toBe(false)
    let state = workloadDiagnosisReducer(initialDiagnosis, { type: 'inspect', signal: 'logs' })
    state = workloadDiagnosisReducer(state, { type: 'fix' })
    expect(state.restarted).toBe(false)
    state = workloadDiagnosisReducer(state, { type: 'restart' })
    state = workloadDiagnosisReducer(state, { type: 'verify' })
    expect(state.sawLogs && state.verified).toBe(true)
    expect(workloadDiagnosisReducer(state, { type: 'reset' })).toEqual(initialDiagnosis)
  })
})
