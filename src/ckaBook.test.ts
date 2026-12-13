import { describe, expect, it } from 'vitest'
import { courseChapters, flattenTopics } from './courseCatalog'
import { ckaBook } from './ckaBook'

describe('in-depth CKA chapters', () => {
  it('provides substantial original reading for every indexed topic', () => {
    const topicIds = courseChapters.flatMap(chapter => flattenTopics(chapter.topics))
    const shortChapters: string[] = []
    for (const id of topicIds) {
      const chapter = ckaBook[id]
      expect(chapter, `Missing chapter for ${id}`).toBeDefined()
      expect(chapter.sections).toHaveLength(3)
      const wordCount = chapter.sections
        .map(section => section.body.trim().split(/\s+/).length)
        .reduce((total, count) => total + count, 0)
      if (wordCount < 150) shortChapters.push(`${id}: ${wordCount} words`)
    }
    expect(shortChapters).toEqual([])
  })
})
