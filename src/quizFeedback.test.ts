import { describe, expect, it } from 'vitest'
import { arrangeQuiz, quizFeedback } from './quizFeedback'
import { materials } from './LearningMaterials'
import { extendedLessons } from './ExtendedLessons'
import { ckaLessons } from './ckaLessons'

const quizzes = [
  ...Object.entries(materials),
  ...[...extendedLessons, ...ckaLessons].map(lesson => [lesson.id, lesson.material] as const),
]

describe('knowledge check feedback', () => {
  it('explains every wrong option of every check and keeps the correct answer', () => {
    expect(Object.keys(quizFeedback).sort()).toEqual(quizzes.map(([id]) => id).sort())
    for (const [id, material] of quizzes) {
      const quiz = arrangeQuiz(id, material.options, material.answer)
      expect(quiz.options[quiz.answer], id).toBe(material.options[material.answer])
      expect([...quiz.options].sort(), id).toEqual([...material.options].sort())
      const wrong = quiz.options.filter((_, index) => index !== quiz.answer)
      expect(Object.keys(quiz.wrong).sort(), id).toEqual(wrong.sort())
    }
  })

  it('spreads correct answers across all positions', () => {
    const counts = [0, 0, 0]
    for (const [id, material] of quizzes) counts[arrangeQuiz(id, material.options, material.answer).answer] += 1
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1)
  })
})
