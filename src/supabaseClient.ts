import { createClient } from '@supabase/supabase-js'
import type { Provider, SupabaseClient } from '@supabase/supabase-js'

export type PracticeStatsRow = {
  completedRuns: number
  guidedRuns: number
  hintsRevealed: number
  wrongDiagnoses: number
}

export type Database = {
  public: {
    Tables: {
      user_learning_progress: {
        Row: {
          user_id: string
          passed_lessons: string[]
          practice_progress: Record<string, PracticeStatsRow>
          updated_at: string
        }
        Insert: {
          user_id: string
          passed_lessons?: string[]
          practice_progress?: Record<string, PracticeStatsRow>
          updated_at?: string
        }
        Update: {
          passed_lessons?: string[]
          practice_progress?: Record<string, PracticeStatsRow>
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type OAuthProvider = Extract<Provider, 'google' | 'github'>

export const oauthProviders: { id: OAuthProvider; label: string }[] = [
  { id: 'google', label: 'Google' },
  { id: 'github', label: 'GitHub' },
]

type SupabaseSetup =
  | { client: SupabaseClient<Database>; error: null; configured: true }
  | { client: null; error: string | null; configured: false }

let client: SupabaseClient<Database> | null = null

export function getSupabaseSetup(): SupabaseSetup {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
  if (!url && !anonKey) return { client: null, error: null, configured: false }
  if (!url || !anonKey) {
    return { client: null, error: 'Set both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable account sign-in.', configured: false }
  }
  try {
    client ??= createClient<Database>(url, anonKey, { auth: { flowType: 'pkce', detectSessionInUrl: true } })
    return { client, error: null, configured: true }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return { client: null, error: `Could not initialize account sign-in: ${message}`, configured: false }
  }
}
