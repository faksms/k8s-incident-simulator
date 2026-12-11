import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import TopologyLesson from './TopologyLesson'

vi.mock('framer-motion', async importOriginal => ({
  ...await importOriginal<typeof import('framer-motion')>(),
  useReducedMotion: () => true,
}))

describe('topology lesson', () => {
  it('renders Pods without an entrance animation when reduced motion is requested', () => {
    const markup = renderToStaticMarkup(<TopologyLesson onSelect={() => {}}/>)
    expect(markup).toContain('class="topology-pod-card')
    expect(markup).not.toContain('scale(0.8')
    expect(markup).not.toContain('opacity:0')
  })
})
