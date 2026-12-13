import { describe, expect, it } from 'vitest'
import { accountPracticeProgressKey, accountProgressKey, mergeProgressSnapshots } from './accountProgress'

describe('account progress', () => {
  it('uses separate browser storage keys for each account', () => {
    expect(accountProgressKey('user/one')).not.toBe(accountProgressKey('user/two'))
    expect(accountPracticeProgressKey('user/one')).not.toBe(accountPracticeProgressKey('user/two'))
    expect(accountProgressKey('user/one')).toContain('user%2Fone')
  })

  it('combines lesson checks and keeps the highest practice counts when merging', () => {
    const merged = mergeProgressSnapshots(
      {
        passedLessons: new Set(['pods', 'dns']),
        practiceProgress: { '0': { completedRuns: 4, guidedRuns: 2, hintsRevealed: 1, wrongDiagnoses: 3 } },
      },
      {
        passedLessons: new Set(['dns', 'rbac']),
        practiceProgress: { '0': { completedRuns: 3, guidedRuns: 3, hintsRevealed: 2, wrongDiagnoses: 1 }, '1': { completedRuns: 1, guidedRuns: 0, hintsRevealed: 0, wrongDiagnoses: 0 } },
      },
    )

    expect([...merged.passedLessons].sort()).toEqual(['dns', 'pods', 'rbac'])
    expect(merged.practiceProgress).toEqual({
      '0': { completedRuns: 4, guidedRuns: 3, hintsRevealed: 2, wrongDiagnoses: 3 },
      '1': { completedRuns: 1, guidedRuns: 0, hintsRevealed: 0, wrongDiagnoses: 0 },
    })
  })
})
