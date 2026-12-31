import { describe, expect, it } from 'vitest'
import { incidentCount, incidentDistractors } from './App'

describe('incident wrong causes', () => {
  it('gives every incident its own set of three wrong causes', () => {
    expect(incidentDistractors).toHaveLength(incidentCount)
    expect(new Set(incidentDistractors.map(list => list.join('|'))).size).toBe(incidentCount)
    for (const list of incidentDistractors) expect(new Set(list).size).toBe(3)
  })
})
