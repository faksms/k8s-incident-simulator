import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import PracticalLab from './PracticalLab'

describe('simulated terminal lab', () => {
  it('offers separate real-cluster practice without claiming to verify it', () => {
    const markup = renderToStaticMarkup(<PracticalLab onBack={() => {}} onVerified={() => {}}/>)
    expect(markup).toContain('href="https://killercoda.com/playgrounds/scenario/cka" target="_blank" rel="noopener noreferrer"')
    expect(markup).toContain('it does not create this simulated scenario')
    expect(markup).toContain('this website cannot check or record your real-cluster results')
    expect(markup).toContain('Simulated terminal')
  })
})
