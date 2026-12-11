import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import LearningMaterials from './LearningMaterials'
import { ckaLessons } from './ckaLessons'

describe('practice guides in field notes', () => {
  it('renders a separate, initially closed guide without marking the knowledge check passed', () => {
    const markup = renderToStaticMarkup(<LearningMaterials lessonId="probes" passed={false} onPass={() => {}}/>)
    expect(markup).toContain('<details class="materials-practice">')
    expect(markup).toContain('this website does not run commands or check your cluster')
    expect(markup).toContain('before running: angle brackets can be interpreted as shell redirection')
    expect(markup).toContain('Observe readiness failure')
    expect(markup).not.toContain('CHECK PASSED')
  })

  it('renders practice for lessons supplying their own field notes', () => {
    const lesson = ckaLessons.find(item => item.id === 'multiple-schedulers')
    expect(lesson).toBeDefined()
    const markup = renderToStaticMarkup(<LearningMaterials lessonId="multiple-schedulers" passed={false} onPass={() => {}} extraMaterial={lesson?.material}/>)
    expect(markup).toContain('Recognize why a Pod waits for a named scheduler.')
    expect(markup).toContain('team-scheduler')
  })
})
