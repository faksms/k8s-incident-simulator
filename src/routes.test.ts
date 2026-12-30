import { describe, expect, it } from 'vitest'
import { parseRoute, requiresLessonSignIn, routeHash, shouldGateLesson } from './routes'
import { courseChapters, flattenTopics } from './courseCatalog'
import type { Route } from './routes'

describe('shareable routes', () => {
  const lessons = ['pods', 'dns', 'container-images', 'deployment-strategies']
  it('round-trips lessons, labs, incidents, and their return destinations', () => {
    const routes: Exclude<Route, { page: 'not-found' }>[] = [
      { page: 'architecture' }, { page: 'dashboard' }, { page: 'lesson', id: 'pods' },
      { page: 'architecture', track: 'cka' }, { page: 'lesson', id: 'pods', track: 'cka' },
      { page: 'lesson', id: 'container-images', track: 'cka' }, { page: 'lesson', id: 'deployment-strategies', track: 'cka' },
      { page: 'lab', from: { page: 'lesson', id: 'dns' } },
      { page: 'lab', from: { page: 'lesson', id: 'pods', track: 'cka' } },
      { page: 'incidents', index: 2, guided: false, from: { page: 'dashboard' } },
      { page: 'incidents', index: 2, guided: true, from: { page: 'lesson', id: 'pods', track: 'cka' } },
    ]
    for (const route of routes) expect(parseRoute(routeHash(route), lessons, 13)).toEqual(route)
  })

  it('moves old learning-path links into the unified CKA path', () => {
    for (const oldTrack of ['beginner', 'operator', 'responder']) {
      expect(parseRoute(`#/learn/pods?track=${oldTrack}`, lessons, 13)).toEqual({ page: 'lesson', id: 'pods', track: 'cka' })
    }
  })

  it('rejects unknown lessons, return destinations, and incident numbers', () => {
    expect(parseRoute('#/learn/missing', lessons, 13)).toEqual({ page: 'not-found' })
    expect(parseRoute('#/incidents/13', lessons, 13)).toEqual({ page: 'not-found' })
    expect(parseRoute('#/lab?from=lesson%2Fmissing', lessons, 13)).toEqual({ page: 'not-found' })
    expect(parseRoute('#/learn/pods?track=missing', lessons, 13)).toEqual({ page: 'not-found' })
    expect(parseRoute('#/lab?from=lesson%2Fpods&track=missing', lessons, 13)).toEqual({ page: 'not-found' })
    expect(parseRoute('', lessons, 13)).toEqual({ page: 'architecture' })
  })

  it('requires sign-in for every lesson after chapter one, regardless of track or URL', () => {
    for (const [index, chapter] of courseChapters.entries()) {
      for (const id of flattenTopics(chapter.topics)) {
        const route = id === 'architecture' ? { page: 'architecture' as const } : { page: 'lesson' as const, id }
        expect(requiresLessonSignIn(route)).toBe(index > 0)
        if (route.page === 'lesson') expect(requiresLessonSignIn({ ...route, track: 'cka' })).toBe(index > 0)
      }
    }
    expect(requiresLessonSignIn({ page: 'dashboard' })).toBe(false)
  })

  it('round-trips the dedicated sign-in page and its return lesson', () => {
    expect(parseRoute('#/signin', lessons, 13)).toEqual({ page: 'signin' })
    expect(routeHash({ page: 'signin' })).toBe('#/signin')
    expect(parseRoute('#/signin?next=pods&track=cka', lessons, 13)).toEqual({ page: 'signin', next: 'pods', track: 'cka' })
    expect(routeHash({ page: 'signin', next: 'pods', track: 'cka' })).toBe('#/signin?next=pods&track=cka')
    expect(parseRoute('#/signin?next=unknown', lessons, 13)).toEqual({ page: 'signin' })
  })

  it('keeps later lessons gated while checking and after sign-out, but unlocks for a session', () => {
    const laterLesson = parseRoute('#/learn/pods', lessons, 13)
    expect(shouldGateLesson(laterLesson, false, false)).toBe(true)
    expect(shouldGateLesson(laterLesson, true, false)).toBe(true)
    expect(shouldGateLesson(laterLesson, true, true)).toBe(false)
    expect(shouldGateLesson({ page: 'lesson', id: 'api' }, true, false)).toBe(false)
  })
})
