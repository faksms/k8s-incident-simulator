import { describe, expect, it } from 'vitest'
import { policyConfigResult, routeConfigResult } from './NetworkConfigGuides'

describe('network configuration examples', () => {
  it('requires both the source label and destination port to match the policy', () => {
    expect(policyConfigResult({ allowedRole: 'api', port: 5432 })).toEqual({ peerMatches: true, portMatches: true })
    expect(policyConfigResult({ allowedRole: 'worker', port: 6379 })).toEqual({ peerMatches: false, portMatches: false })
  })

  it('checks route parent, hostname and Service port independently', () => {
    expect(routeConfigResult({ parent: 'shop-gw', host: 'shop.example', port: 8080 })).toEqual({ parentMatches: true, hostMatches: true, portMatches: true })
    expect(routeConfigResult({ parent: 'other-gw', host: 'other.example', port: 9090 })).toEqual({ parentMatches: false, hostMatches: false, portMatches: false })
  })
})
