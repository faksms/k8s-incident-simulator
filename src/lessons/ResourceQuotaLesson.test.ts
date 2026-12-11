import { describe, expect, it } from 'vitest'
import { quotaExerciseComplete } from './ResourceQuotaLesson'

describe('quota practice progress', () => {
  it('requires partial admission, a quota increase, and all three replicas admitted', () => {
    const initial = { cpu: 2000, memory: 2048 }
    const raised = { cpu: 2500, memory: 2560 }
    const accepted = { accepted: true, attempted: 3, admitted: 1, rejected: 0, message: '' }
    expect(quotaExerciseComplete(accepted, 3, raised, null)).toBe(false)
    expect(quotaExerciseComplete(accepted, 3, initial, initial)).toBe(false)
    expect(quotaExerciseComplete(accepted, 2, raised, initial)).toBe(false)
    expect(quotaExerciseComplete(accepted, 3, raised, initial)).toBe(true)
  })
})
