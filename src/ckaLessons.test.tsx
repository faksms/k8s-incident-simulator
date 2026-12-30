import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ckaLessons } from './ckaLessons'
import { ckaBook } from './ckaBook'
import { extendedLessons } from './ExtendedLessons'
import { specializedLessonScenes } from './KubernetesCourse'
import { courseChapters, flattenTopics } from './courseCatalog'

describe('CKA topic lessons', () => {
  it('distinguishes image reference changes from registry tag movement and pull-policy defaulting', () => {
    const image = ckaLessons.find(lesson => lesson.id === 'container-images')
    const detail = image?.material.concepts.find(concept => concept.term === 'Registry and pull policy')?.detail
    expect(detail).toContain('Moving a tag in the registry alone does not change a Deployment Pod template')
    expect(detail).toContain('Changing the image reference in the Deployment Pod template creates a new ReplicaSet')
    expect(detail).toContain('does not automatically recalculate that policy')
  })

  it('explains scheduler exceptions in node-maintenance lessons', () => {
    const upgrade = ckaLessons.find(lesson => lesson.id === 'kubeadm-upgrade')
    const drain = upgrade?.material.concepts.find(concept => concept.term === 'Drain safely')?.detail
    expect(drain).toContain('ordinary scheduler placement')
    expect(drain).toContain('--ignore-daemonsets')
    expect(drain).toContain('direct spec.nodeName assignments bypass the scheduler')
  })

  it('connects each lesson to the course index and a topic-specific interactive scene', () => {
    const indexed = courseChapters.flatMap(chapter => flattenTopics(chapter.topics))
    for (const lesson of ckaLessons) {
      expect(indexed.filter(id => id === lesson.id)).toHaveLength(1)
      expect(lesson.steps).toHaveLength(lesson.diagram.nodes.length)
      expect(ckaBook[lesson.id], `Missing in-depth chapter for ${lesson.id}`).toBeDefined()
      expect(lesson.material.options[lesson.material.answer]).toBeDefined()
      expect(lesson.material.source).toMatch(/^https:\/\//)
    }
    for (const lesson of [...extendedLessons, ...ckaLessons]) {
      const Scene = specializedLessonScenes[lesson.id]
      expect(Scene, `Missing scene for ${lesson.id}`).toBeDefined()
      const markup = renderToStaticMarkup(<Scene/>)
      expect(markup).toContain('<button')
      expect(markup).not.toContain('INTERACTIVE CONCEPT MAP')
      expect(markup, `Missing practice goal for ${lesson.id}`).toContain('TRY IT')
      expect(markup, `Practice goal already complete for ${lesson.id}`).not.toContain('lesson-coach-complete')
    }
  })
})
