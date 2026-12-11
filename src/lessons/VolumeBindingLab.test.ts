import { describe, expect, it } from 'vitest'
import { volumeFit } from './VolumeBindingLab'

describe('static volume matching example', () => {
  it('accepts a request at or below capacity and rejects an oversized request', () => {
    expect(volumeFit(5, 'ReadWriteOnce')).toEqual({ capacityFits: true, modeFits: true })
    expect(volumeFit(6, 'ReadWriteOnce')).toEqual({ capacityFits: false, modeFits: true })
  })

  it('requires an access mode offered by the example PV', () => {
    expect(volumeFit(5, 'ReadWriteMany')).toEqual({ capacityFits: true, modeFits: false })
  })
})
