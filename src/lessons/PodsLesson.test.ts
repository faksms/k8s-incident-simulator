import { describe, expect, it } from 'vitest'
import { hasCompletedPodExploration } from './PodsLesson'

describe('Pod exploration', () => {
  it('requires every helper to be both present and inspected', () => {
    const all = { init: true, sidecar: true, ambassador: true }
    expect(hasCompletedPodExploration(all, { ...all, sidecar: false })).toBe(false)
    expect(hasCompletedPodExploration({ ...all, init: false }, all)).toBe(false)
    expect(hasCompletedPodExploration(all, all)).toBe(true)
  })
})
