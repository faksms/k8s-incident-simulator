import { describe, expect, it } from 'vitest'
import { schedulerOutcome } from './MultipleSchedulersLab'

describe('multiple scheduler example', () => {
  it('only binds a team Pod when its named scheduler is available', () => {
    expect(schedulerOutcome('team', false)).toEqual({ name: 'team-scheduler', bound: false, node: null })
    expect(schedulerOutcome('team', true)).toEqual({ name: 'team-scheduler', bound: true, node: 'worker-b' })
  })

  it('keeps the default scheduler independent of the team scheduler', () => {
    expect(schedulerOutcome('default', false)).toEqual({ name: 'default-scheduler', bound: true, node: 'worker-a' })
    expect(schedulerOutcome('default', true)).toEqual({ name: 'default-scheduler', bound: true, node: 'worker-a' })
  })
})
