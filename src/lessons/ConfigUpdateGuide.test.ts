import { describe, expect, it } from 'vitest'
import { configUpdateReducer, initialConfig } from './ConfigUpdateGuide'

describe('ConfigMap update example', () => {
  it('keeps the environment value until the Pod is replaced', () => {
    let state = configUpdateReducer(initialConfig, { type: 'change' })
    expect([state.source, state.delivered]).toEqual(['dark', 'light'])
    state = configUpdateReducer(state, { type: 'refresh' })
    expect(state.delivered).toBe('light')
    state = configUpdateReducer(state, { type: 'replace' })
    expect(state.delivered).toBe('dark')
    expect(state.compared).toBe(true)
    expect(configUpdateReducer(state, { type: 'reset' })).toEqual(initialConfig)
  })

  it('models a delayed projected file update', () => {
    let state = configUpdateReducer(initialConfig, { type: 'method', value: 'volume' })
    state = configUpdateReducer(state, { type: 'change' })
    expect(state.delivered).toBe('light')
    state = configUpdateReducer(state, { type: 'refresh' })
    expect(state.delivered).toBe('dark')
    expect(state.compared).toBe(true)
  })
})
