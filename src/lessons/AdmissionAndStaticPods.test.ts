import { describe, expect, it } from 'vitest'
import { memoryAdmission } from './LimitRangeLab'
import { initialStaticPod, staticPodReducer } from './StaticPodLab'

describe('admission and static Pod examples', () => {
  it('checks minimum, maximum and request-to-limit boundaries', () => {
    expect(memoryAdmission(128, 512)).toEqual({ minimum: true, maximum: true, ordered: true })
    expect(memoryAdmission(64, 256).minimum).toBe(false)
    expect(memoryAdmission(128, 576).maximum).toBe(false)
    expect(memoryAdmission(256, 128).ordered).toBe(false)
  })

  it('recreates a deleted mirror without removing the local Pod', () => {
    let state = staticPodReducer(initialStaticPod, { type: 'delete' })
    expect(state.mirror).toBe(false)
    expect(state.running).toBe(true)
    state = staticPodReducer(state, { type: 'sync' })
    expect(state.mirror).toBe(true)
    expect(state.sawRecreation).toBe(true)
    expect(staticPodReducer(state, { type: 'reset' })).toEqual(initialStaticPod)
  })

  it('runs without the API and stops after the manifest is removed and synced', () => {
    let state = staticPodReducer(initialStaticPod, { type: 'api' })
    expect(staticPodReducer(state, { type: 'delete' }).mirror).toBe(true)
    state = staticPodReducer(state, { type: 'manifest' })
    state = staticPodReducer(state, { type: 'sync' })
    expect(state.running).toBe(false)
  })

  it('remembers a deleted mirror until the API returns and kubelet recreates it', () => {
    let state = staticPodReducer(initialStaticPod, { type: 'delete' })
    state = staticPodReducer(state, { type: 'api' })
    state = staticPodReducer(state, { type: 'sync' })
    expect(state.sawRecreation).toBe(false)
    state = staticPodReducer(state, { type: 'api' })
    state = staticPodReducer(state, { type: 'sync' })
    expect(state.mirror).toBe(true)
    expect(state.sawRecreation).toBe(true)
  })
})
