import React from 'react'
import type { Session } from '@supabase/supabase-js'
import { accountPracticeProgressKey, accountProgressKey, loadAccountProgress, mergeProgressSnapshots, saveAccountProgress } from './accountProgress'
import type { ProgressSnapshot } from './accountProgress'
import { decodeProgress, progressKey } from './progress'
import { decodePracticeProgress, practiceProgressKey, recordPracticeRun } from './practiceProgress'
import type { PracticeProgress, PracticeRun } from './practiceProgress'
import { getSupabaseSetup } from './supabaseClient'
import type { OAuthProvider } from './supabaseClient'
import { incidentProgressId } from './learningPaths'

type AccountStatus = 'not-configured' | 'checking' | 'signed-out' | 'signing-in' | 'loading-profile' | 'synced' | 'saving' | 'error'

type StoredSnapshot = ProgressSnapshot & { storageError: boolean }

function readStoredSnapshot(userId: string | null): StoredSnapshot {
  const courseKey = userId ? accountProgressKey(userId) : progressKey
  const practiceKey = userId ? accountPracticeProgressKey(userId) : practiceProgressKey
  let storageError = false
  let passedLessons = new Set<string>()
  let practiceProgress: PracticeProgress = {}
  try {
    passedLessons = decodeProgress(window.localStorage.getItem(courseKey))
  } catch (error) {
    console.warn('Could not load course progress:', error)
    storageError = true
  }
  try {
    practiceProgress = decodePracticeProgress(window.localStorage.getItem(practiceKey))
  } catch (error) {
    console.warn('Could not load practice progress:', error)
    storageError = true
  }
  return { passedLessons, practiceProgress, storageError }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function useLearningProgress() {
  const [setup] = React.useState(getSupabaseSetup)
  const client = setup.client
  const [initialSnapshot] = React.useState(() => readStoredSnapshot(null))
  const [passedLessons, setPassedLessons] = React.useState(initialSnapshot.passedLessons)
  const [practiceProgress, setPracticeProgress] = React.useState(initialSnapshot.practiceProgress)
  const [storageError, setStorageError] = React.useState(initialSnapshot.storageError)
  const [session, setSession] = React.useState<Session | null>(null)
  const [sessionReady, setSessionReady] = React.useState(!client)
  const [sessionCheckFailed, setSessionCheckFailed] = React.useState(false)
  const [activeUserId, setActiveUserId] = React.useState<string | null>(null)
  const [profileLoaded, setProfileLoaded] = React.useState(false)
  const [status, setStatus] = React.useState<AccountStatus>(
    client ? 'checking' : setup.error ? 'error' : 'not-configured',
  )
  const [authError, setAuthError] = React.useState<string | null>(setup.error)
  const [retryCount, setRetryCount] = React.useState(0)
  const profileRequest = React.useRef(0)
  const saveQueue = React.useRef<Promise<void>>(Promise.resolve())
  const userId = session?.user.id ?? null

  React.useEffect(() => {
    if (!client) return
    let active = true
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setSessionReady(true)
      setSessionCheckFailed(false)
      setAuthError(null)
    })
    void client.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) {
        setSessionCheckFailed(true)
        setAuthError(`Could not check your sign-in status: ${error.message}`)
        setStatus('error')
      } else {
        setSessionCheckFailed(false)
        setSession(data.session)
      }
      setSessionReady(true)
    }).catch(error => {
      if (!active) return
      setSessionCheckFailed(true)
      setAuthError(`Could not check your sign-in status: ${errorMessage(error)}`)
      setStatus('error')
      setSessionReady(true)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [client])

  React.useEffect(() => {
    if (!sessionReady) return
    const requestId = ++profileRequest.current
    if (!userId) {
      const local = readStoredSnapshot(null)
      setActiveUserId(null)
      setProfileLoaded(false)
      setPassedLessons(local.passedLessons)
      setPracticeProgress(local.practiceProgress)
      setStorageError(local.storageError)
      setStatus(client ? sessionCheckFailed ? 'error' : 'signed-out' : setup.error ? 'error' : 'not-configured')
      if (!setup.error && !sessionCheckFailed) setAuthError(null)
      return
    }

    setActiveUserId(null)
    setProfileLoaded(false)
    setStatus('loading-profile')
    setAuthError(null)
    const accountLocal = readStoredSnapshot(userId)
    const anonymousLocal = readStoredSnapshot(null)
    setStorageError(accountLocal.storageError || anonymousLocal.storageError)

    void (async () => {
      try {
        if (!client) throw new Error('Account sign-in is not configured.')
        const remote = await loadAccountProgress(client, userId)
        if (profileRequest.current !== requestId) return
        const merged = mergeProgressSnapshots(anonymousLocal, accountLocal, remote)
        setPassedLessons(merged.passedLessons)
        setPracticeProgress(merged.practiceProgress)
        setActiveUserId(userId)
        setProfileLoaded(true)
        setStatus('synced')
      } catch (error) {
        if (profileRequest.current !== requestId) return
        const local = mergeProgressSnapshots(anonymousLocal, accountLocal)
        setPassedLessons(local.passedLessons)
        setPracticeProgress(local.practiceProgress)
        setActiveUserId(userId)
        setAuthError(`Could not load cloud progress. Your browser copy is still available. ${errorMessage(error)}`)
        setStatus('error')
      }
    })()
    return () => {
      if (profileRequest.current === requestId) profileRequest.current++
    }
  }, [client, sessionCheckFailed, sessionReady, userId, retryCount, setup.error])

  React.useEffect(() => {
    if (!sessionReady || activeUserId !== userId) return
    const courseKey = userId ? accountProgressKey(userId) : progressKey
    const practiceKey = userId ? accountPracticeProgressKey(userId) : practiceProgressKey
    try {
      window.localStorage.setItem(courseKey, JSON.stringify([...passedLessons]))
      window.localStorage.setItem(practiceKey, JSON.stringify(practiceProgress))
    } catch (error) {
      console.warn('Could not save learning progress:', error)
      setStorageError(true)
    }
  }, [activeUserId, passedLessons, practiceProgress, sessionReady, userId])

  React.useEffect(() => {
    if (!client || !userId || activeUserId !== userId || !profileLoaded) return
    let active = true
    const snapshot = { passedLessons, practiceProgress }
    const timeout = window.setTimeout(() => {
      setStatus('saving')
      setAuthError(null)
      const operation = saveQueue.current.then(async () => {
        if (!active) return
        await saveAccountProgress(client, userId, snapshot)
      })
      saveQueue.current = operation.then(() => {
        if (active) setStatus('synced')
      }).catch(error => {
        if (active) {
          setAuthError(`Could not save cloud progress. Your browser copy is still available. ${errorMessage(error)}`)
          setStatus('error')
        }
      })
    }, 350)
    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [activeUserId, client, passedLessons, practiceProgress, profileLoaded, userId])

  const markPassed = React.useCallback((id: string) => {
    setPassedLessons(current => new Set(current).add(id))
  }, [])

  const recordIncident = React.useCallback((index: number, run: PracticeRun) => {
    markPassed(incidentProgressId(index))
    setPracticeProgress(current => recordPracticeRun(current, index, run))
  }, [markPassed])

  const signIn = React.useCallback(async (provider: OAuthProvider) => {
    if (!client) {
      setAuthError(setup.error ?? 'Account sign-in is not configured.')
      setStatus('error')
      return
    }
    setStatus('signing-in')
    setAuthError(null)
    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}${window.location.hash}`
      const { error } = await client.auth.signInWithOAuth({ provider, options: { redirectTo } })
      if (error) throw error
    } catch (error) {
      setAuthError(`Could not start ${provider} sign-in: ${errorMessage(error)}`)
      setStatus('signed-out')
    }
  }, [client, setup.error])

  const signOut = React.useCallback(async () => {
    if (!client) return
    try {
      const { error } = await client.auth.signOut()
      if (error) throw error
    } catch (error) {
      setAuthError(`Could not sign out: ${errorMessage(error)}`)
      setStatus('error')
    }
  }, [client])

  const retrySync = React.useCallback(() => {
    setRetryCount(value => value + 1)
  }, [])

  return {
    passedLessons,
    practiceProgress,
    storageError,
    markPassed,
    recordIncident,
    accountStatus: status,
    accountSessionReady: sessionReady,
    accountSignedIn: Boolean(session),
    accountEmail: session?.user.email ?? null,
    accountError: authError,
    accountConfigured: setup.configured,
    signIn,
    signOut,
    retrySync,
  }
}
