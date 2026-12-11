import { describe, expect, it } from 'vitest'
import { ckaPractice } from './ckaPractice'
import { courseChapters, flattenTopics } from './courseCatalog'

describe('real-cluster practice guides', () => {
  it('covers exactly the course catalog, including nested topics', () => {
    const topics = courseChapters.flatMap(chapter => flattenTopics(chapter.topics))
    expect(new Set(topics).size).toBe(topics.length)
    expect(Object.keys(ckaPractice).sort()).toEqual([...topics].sort())
    for (const id of topics) {
      const guide = ckaPractice[id]
      expect(guide.goal.trim()).not.toBe('')
      expect(guide.prerequisites.trim()).not.toBe('')
      expect(guide.steps.length).toBeGreaterThanOrEqual(3)
      for (const step of guide.steps) {
        expect(step.title.trim()).not.toBe('')
        expect(step.instruction.trim()).not.toBe('')
        expect(step.check.trim()).not.toBe('')
      }
    }
  })

  it('explains unavailable named schedulers and readiness independently of liveness', () => {
    expect(ckaPractice['multiple-schedulers'].steps.map(step => `${step.instruction} ${step.check}`).join(' ')).toContain('Pending')
    expect(ckaPractice.probes.steps.map(step => step.check).join(' ')).toContain('Liveness does not wait for readiness')
  })

  it('uses separate Service names when inspecting both entry points', () => {
    const commands = ckaPractice['service-types'].steps.flatMap(step => step.code ?? [])
    expect(commands.join('\n')).toContain('kubectl get service web-node web-lb -n cka-practice')
  })

  it('waits for a replacement StatefulSet Pod before reading its data', () => {
    const replacement = ckaPractice.statefulsets.steps.find(step => step.title === 'Replace and verify')
    expect(replacement?.code).toMatch(/kubectl delete pod database-0[\s\S]*kubectl wait --for=create pod\/database-0[\s\S]*kubectl wait --for=condition=Ready pod\/database-0[\s\S]*kubectl exec database-0/)
  })
})
