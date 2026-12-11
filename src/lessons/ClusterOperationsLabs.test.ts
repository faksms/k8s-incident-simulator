import { describe, expect, it } from 'vitest'
import { initialSnapshot, initialUpgrade, snapshotReducer, upgradeReducer } from './ClusterOperationsLabs'

describe('cluster operations examples', () => {
  it('blocks unsupported upgrades and missing backups', () => {
    const skipped = upgradeReducer(initialUpgrade, { type: 'target', value: 'skip' })
    expect(upgradeReducer(skipped, { type: 'advance' }).stage).toBe(0)
    expect(upgradeReducer(initialUpgrade, { type: 'advance' }).stage).toBe(0)
  })

  it('waits for the PDB before draining and resets the workflow', () => {
    let state = upgradeReducer(initialUpgrade, { type: 'backup', value: true })
    state = upgradeReducer(state, { type: 'advance' })
    state = upgradeReducer(state, { type: 'advance' })
    state = upgradeReducer(state, { type: 'advance' })
    expect(state.stage).toBe(2)
    expect(state.sawBlockedDrain).toBe(true)
    state = upgradeReducer(state, { type: 'drain', value: true })
    state = upgradeReducer(state, { type: 'advance' })
    state = upgradeReducer(state, { type: 'advance' })
    state = upgradeReducer(state, { type: 'advance' })
    expect(state.stage).toBe(5)
    expect(upgradeReducer(state, { type: 'reset' })).toEqual(initialUpgrade)
  })

  it('restores a snapshot point in time only after inspection', () => {
    expect(snapshotReducer(initialSnapshot, { type: 'restore' }).objects).toBe(1)
    let state = snapshotReducer(initialSnapshot, { type: 'save' })
    state = snapshotReducer(state, { type: 'create' })
    expect(snapshotReducer(state, { type: 'restore' }).objects).toBe(2)
    state = snapshotReducer(state, { type: 'verify' })
    state = snapshotReducer(state, { type: 'restore' })
    expect(state.objects).toBe(1)
    expect(state.sawLoss).toBe(true)
    expect(snapshotReducer(state, { type: 'reset' })).toEqual(initialSnapshot)
  })
})
