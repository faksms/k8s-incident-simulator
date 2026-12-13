import { decodeProgress, progressKey } from './progress'
import { decodePracticeProgress, practiceProgressKey } from './practiceProgress'
import type { PracticeProgress } from './practiceProgress'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './supabaseClient'

export type ProgressSnapshot = {
  passedLessons: Set<string>
  practiceProgress: PracticeProgress
}

export function accountProgressKey(userId: string): string {
  return `${progressKey}:account:${encodeURIComponent(userId)}`
}

export function accountPracticeProgressKey(userId: string): string {
  return `${practiceProgressKey}:account:${encodeURIComponent(userId)}`
}

export function mergeProgressSnapshots(...snapshots: ProgressSnapshot[]): ProgressSnapshot {
  const passedLessons = new Set<string>()
  const practiceProgress: PracticeProgress = {}
  for (const snapshot of snapshots) {
    for (const id of snapshot.passedLessons) passedLessons.add(id)
    for (const [index, stats] of Object.entries(snapshot.practiceProgress)) {
      const previous = practiceProgress[index]
      practiceProgress[index] = previous ? {
        completedRuns: Math.max(previous.completedRuns, stats.completedRuns),
        guidedRuns: Math.max(previous.guidedRuns, stats.guidedRuns),
        hintsRevealed: Math.max(previous.hintsRevealed, stats.hintsRevealed),
        wrongDiagnoses: Math.max(previous.wrongDiagnoses, stats.wrongDiagnoses),
      } : { ...stats }
    }
  }
  return { passedLessons, practiceProgress }
}

export async function loadAccountProgress(client: SupabaseClient<Database>, userId: string): Promise<ProgressSnapshot> {
  const { data, error } = await client
    .from('user_learning_progress')
    .select('passed_lessons, practice_progress')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  if (!data) return { passedLessons: new Set(), practiceProgress: {} }
  return {
    passedLessons: decodeProgress(JSON.stringify(data.passed_lessons)),
    practiceProgress: decodePracticeProgress(JSON.stringify(data.practice_progress)),
  }
}

export async function saveAccountProgress(
  client: SupabaseClient<Database>,
  userId: string,
  snapshot: ProgressSnapshot,
): Promise<void> {
  const { error } = await client.from('user_learning_progress').upsert({
    user_id: userId,
    passed_lessons: [...snapshot.passedLessons],
    practice_progress: snapshot.practiceProgress,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id' })
  if (error) throw error
}

