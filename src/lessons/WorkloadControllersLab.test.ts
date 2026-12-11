import { describe, expect, it } from 'vitest'
import { cronStep, jobStep } from './WorkloadControllersLab'

describe('workload controller examples', () => {
  it('retries failed Job attempts until the completion target or backoff is reached', () => {
    let job = jobStep({ successes: 0, failures: 0 }, 'failure')
    job = jobStep(job, 'success')
    job = jobStep(job, 'success')
    job = jobStep(job, 'success')
    expect(job).toEqual({ successes: 3, failures: 1 })
    expect(jobStep(job, 'failure')).toEqual(job)
    const failed = { successes: 0, failures: 3 }
    expect(jobStep(failed, 'success')).toEqual(failed)
  })

  it('skips overlapping CronJob ticks and starts again after completion', () => {
    let cron = cronStep({ created: 0, active: false, skipped: 0 }, 'tick')
    cron = cronStep(cron, 'tick')
    expect(cron).toEqual({ created: 1, active: true, skipped: 1 })
    cron = cronStep(cron, 'finish')
    expect(cronStep(cron, 'tick')).toEqual({ created: 2, active: true, skipped: 1 })
  })
})
