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
    expect(markup).toContain('href="https://killercoda.com/playgrounds/scenario/cka" target="_blank" rel="noopener noreferrer"')
    expect(markup).toContain('Open free practice cluster (opens in a new tab)')
    expect(markup).toContain('Free sessions last up to one hour')
    expect(markup).toContain('the environment and your work are deleted when the session ends or you close the tab')
    expect(markup).toContain('The playground may not support every exercise')
    expect(markup).toContain('this website cannot check or record your real-cluster results')
    expect(markup).toContain('IN-DEPTH CHAPTER')
    expect(markup).toContain('Three health checks answer different questions')
    expect(markup).not.toContain('Further reading:')
    expect(markup).toContain('Observe readiness failure')
    expect(markup).not.toContain('CHECK PASSED')
  })

  it('lists deployments and Pods without an invalid multi-type watch, then watches one type', () => {
    const markup = renderToStaticMarkup(<LearningMaterials lessonId="architecture" passed={false} onPass={() => {}}/>)
    expect(markup).toContain('kubectl get deployments,pods -A')
    expect(markup).toContain('press Ctrl+C to stop')
    expect(markup).toContain('kubectl get pods -A -l app=web -w')
    expect(markup).not.toContain('kubectl get deployments,pods -w')
  })

  it('renders practice for lessons supplying their own field notes', () => {
    const lesson = ckaLessons.find(item => item.id === 'multiple-schedulers')
    expect(lesson).toBeDefined()
    const markup = renderToStaticMarkup(<LearningMaterials lessonId="multiple-schedulers" passed={false} onPass={() => {}} extraMaterial={lesson?.material}/>)
    expect(markup).toContain('Recognize why a Pod waits for a named scheduler.')
    expect(markup).toContain('team-scheduler')
  })
})
