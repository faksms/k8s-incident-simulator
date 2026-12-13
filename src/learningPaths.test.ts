import { describe, expect, it } from 'vitest'
import { courseLessonIds } from './KubernetesCourse'
import { courseChapters, flattenTopics } from './courseCatalog'
import { learningPaths, nextPathTopic, pathChapters, weeklyIncidentIndex } from './learningPaths'
import { incidentCount, incidentTopics } from './App'
import { ckaCurriculum } from './ckaCurriculum'

describe('learning paths', () => {
  it('only links to existing lessons and recommends the first unpassed topic', () => {
    expect(learningPaths.map(path => path.id)).toEqual(['cka'])
    const available = new Set(['architecture', ...courseLessonIds])
    for (const path of learningPaths) {
      expect(path.topics.length).toBeGreaterThan(0)
      expect(path.topics.every(topic => available.has(topic.id))).toBe(true)
      expect(new Set(path.topics.map(topic => topic.id)).size).toBe(path.topics.length)
      const chapters = pathChapters(path)
      expect(chapters.flatMap(chapter => chapter.topics).map(topic => topic.id).sort()).toEqual(path.topics.map(topic => topic.id).sort())
      expect(nextPathTopic(path, new Set()).id).toBe(chapters[0].topics[0].id)
    }
    expect(incidentTopics).toHaveLength(incidentCount)
    expect(incidentTopics.every(id => available.has(id))).toBe(true)
    const path = learningPaths[0]
    expect(nextPathTopic(path, new Set(['architecture'])).id).toBe('getting-started')
    expect(nextPathTopic(path, new Set(path.topics.map(topic => topic.id))).id).toBe('architecture')
  })

  it('brings every indexed course topic into the CKA path exactly once', () => {
    const ckaPath = learningPaths.find(item => item.id === 'cka')!
    const ckaTopics = pathChapters(ckaPath).flatMap(chapter => chapter.topics.map(topic => topic.id))
    const indexedTopics = courseChapters.flatMap(chapter => flattenTopics(chapter.topics))
    expect(ckaPath.title).toBe('CKA study path')
    expect(ckaTopics).toEqual(indexedTopics)
  })

  it('links every published competency group to existing lessons', () => {
    const topics = new Set(learningPaths[0].topics.map(topic => topic.id))
    expect(ckaCurriculum.map(domain => domain.weight)).toEqual([25, 15, 20, 10, 30])
    expect(ckaCurriculum.map(domain => domain.skills.length)).toEqual([8, 5, 6, 3, 6])
    for (const domain of ckaCurriculum) {
      for (const skill of domain.skills) {
        expect(skill.topics.length).toBeGreaterThan(0)
        expect(skill.topics.every(id => topics.has(id))).toBe(true)
      }
    }
    expect(ckaCurriculum[1].skills.find(skill => skill.title.includes('scheduling'))?.topics).toContain('multiple-schedulers')
    expect(ckaCurriculum.find(domain => domain.title === 'Troubleshooting')?.skills.find(skill => skill.topics.includes('jsonpath'))?.title).toContain('JSONPath')
  })

  it('rotates on UTC Mondays and wraps around the scenario library', () => {
    expect(weeklyIncidentIndex(new Date('2026-11-23T00:00:00Z'), 13)).toBe(weeklyIncidentIndex(new Date('2026-11-29T23:59:59Z'), 13))
    const current = weeklyIncidentIndex(new Date('2026-11-23T00:00:00Z'), 13)
    expect(weeklyIncidentIndex(new Date('2026-11-30T00:00:00Z'), 13)).toBe((current + 1) % 13)
    expect(() => weeklyIncidentIndex(new Date('invalid'), 13)).toThrow()
    expect(() => weeklyIncidentIndex(new Date(), 0)).toThrow()
  })
})
