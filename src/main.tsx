import React from 'react'
import ReactDOM from 'react-dom/client'
import App, { incidentCount } from './App'
import KubernetesCourse, { courseLessonIds, initialLessonIndex } from './KubernetesCourse'
import ClusterArchitecture from './ClusterArchitecture'
import PracticalLab from './PracticalLab'
import LearningDashboard from './LearningDashboard'
import SignInPage from './SignInPage'
import { learningPaths, pathChapters, serviceLabProgressId, weeklyIncidentIndex } from './learningPaths'
import { useLearningProgress } from './useLearningProgress'
import type { OAuthProvider } from './supabaseClient'
import { parseRoute, routeHash, shouldGateLesson } from './routes'
import type { ReturnRoute, Route } from './routes'
import './index.css'
import './SitePolish.css'

function LearningPath() {
  const [route, setRoute] = React.useState<Route>(() => parseRoute(window.location.hash, courseLessonIds, incidentCount))
  const progress = useLearningProgress()
  const { passedLessons, practiceProgress, storageError, markPassed, recordIncident } = progress
  const lastLesson = React.useRef(courseLessonIds[initialLessonIndex])
  if (route.page === 'lesson') lastLesson.current = route.id
  React.useEffect(() => {
    const readLocation = () => setRoute(parseRoute(window.location.hash, courseLessonIds, incidentCount))
    window.addEventListener('popstate', readLocation)
    window.addEventListener('hashchange', readLocation)
    return () => { window.removeEventListener('popstate', readLocation); window.removeEventListener('hashchange', readLocation) }
  }, [])
  function navigate(next: Exclude<Route, { page: 'not-found' }>) {
    const hash = routeHash(next)
    if (window.location.hash !== hash) window.history.pushState(null, '', hash)
    setRoute(next)
    window.scrollTo(0, 0)
  }
  function openPractical(from: ReturnRoute) {
    navigate({ page: 'lab', from })
  }
  function openTopic(id: string, track?: string) {
    if (id === 'architecture') { navigate(track ? { page: 'architecture', track } : { page: 'architecture' }); return }
    const index = courseLessonIds.indexOf(id)
    if (index < 0) throw new Error(`Unknown course topic: ${id}`)
    navigate(track ? { page: 'lesson', id, track } : { page: 'lesson', id })
  }
  function openIncidents(index: number, weekly: boolean, from: ReturnRoute) {
    navigate({ page: 'incidents', index, guided: !weekly, from })
  }
  const home: ReturnRoute = route.page === 'architecture' ? route : { page: 'architecture' }
  const dashboard: ReturnRoute = { page: 'dashboard' }
  const lesson: ReturnRoute = route.page === 'lesson' ? route : { page: 'lesson', id: lastLesson.current }
  const account = {
    status: progress.accountStatus,
    configured: progress.accountConfigured,
    signedIn: progress.accountSignedIn,
    email: progress.accountEmail,
    error: progress.accountError,
    onSignIn: (provider: OAuthProvider) => { void progress.signIn(provider) },
    onSignOut: () => { void progress.signOut() },
    onRetry: progress.retrySync,
  }
  const gated = shouldGateLesson(route, progress.accountSessionReady, progress.accountSignedIn)
  React.useEffect(() => {
    if (!gated || !progress.accountSessionReady || route.page !== 'lesson') return
    const next: Route = route.track ? { page: 'signin', next: route.id, track: route.track } : { page: 'signin', next: route.id }
    window.history.replaceState(null, '', routeHash(next))
    setRoute(next)
  }, [gated, progress.accountSessionReady, route])
  const continueAfterSignIn = () => {
    if (route.page !== 'signin') return
    if (route.next) navigate(route.track ? { page: 'lesson', id: route.next, track: route.track } : { page: 'lesson', id: route.next })
    else navigate(home)
  }
  React.useEffect(() => {
    if (route.page === 'signin' && route.next && progress.accountSessionReady && progress.accountSignedIn) {
      window.history.replaceState(null, '', routeHash(route.track ? { page: 'lesson', id: route.next, track: route.track } : { page: 'lesson', id: route.next }))
      setRoute(route.track ? { page: 'lesson', id: route.next, track: route.track } : { page: 'lesson', id: route.next })
    }
  }, [route, progress.accountSessionReady, progress.accountSignedIn])
  const page = gated
    ? <SignInPage account={account} locked onBack={() => navigate(home)} onContinue={() => undefined}/>
    : route.page === 'signin'
    ? <SignInPage account={account} locked={Boolean(route.next)} onBack={() => navigate(home)} onContinue={continueAfterSignIn}/>
    : route.page === 'architecture'
    ? <ClusterArchitecture onComplete={() => {
        const path = learningPaths.find(item => item.id === route.track)
        const next = path && pathChapters(path).flatMap(chapter => chapter.topics).find(topic => topic.id !== 'architecture')
        if (next && path) openTopic(next.id, path.id)
        else openTopic(lastLesson.current)
      }} onPractical={() => openPractical(home)} onDashboard={() => navigate(dashboard)} onSignIn={() => navigate({ page: 'signin' })} passed={passedLessons.has('architecture')} onPass={() => markPassed('architecture')} trackName={learningPaths.find(path => path.id === route.track)?.title} />
    : route.page === 'lesson'
      ? <KubernetesCourse index={courseLessonIds.indexOf(route.id)} track={route.track} onIndexChange={(index, track) => openTopic(courseLessonIds[index], track)} passedLessons={passedLessons} onPass={markPassed} onArchitecture={track => openTopic('architecture', track)} onComplete={() => openIncidents(0, false, lesson)} onSkip={() => openIncidents(0, false, lesson)} onPractical={() => openPractical(lesson)} onDashboard={() => navigate(dashboard)} onRelatedIncident={index => openIncidents(index, false, lesson)} />
      : route.page === 'lab'
        ? <PracticalLab onBack={() => navigate(route.from)} onVerified={() => markPassed(serviceLabProgressId)} />
        : route.page === 'dashboard'
          ? <LearningDashboard passed={passedLessons} practiceProgress={practiceProgress} lessonIds={['architecture', ...courseLessonIds]} incidentCount={incidentCount} weeklyIndex={weeklyIncidentIndex(new Date(), incidentCount)} onTopic={openTopic} onLab={() => openPractical(dashboard)} onIncident={index => openIncidents(index, true, dashboard)} onBack={() => navigate(home)} account={account} />
          : route.page === 'incidents'
            ? <App initialIndex={route.index} initialGuided={route.guided} onScenarioChange={(index, guided) => navigate({ ...route, index, guided })} onReturnToCourse={() => route.from.page === 'lesson' ? navigate(route.from) : openTopic(lastLesson.current)} onDashboard={() => navigate(dashboard)} onTopic={openTopic} onReviewed={recordIncident} />
            : <main className="welcome"><section className="welcome-card"><h1>Page not found</h1><p>This link does not match a lesson or exercise.</p><button className="primary-button" onClick={() => navigate(home)}>Go to the start</button></section></main>
  return <>{storageError && <p className="progress-storage-warning" role="alert">Some progress could not be saved or loaded in this browser. Affected records will only be kept for this session.</p>}{page}</>
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><LearningPath /></React.StrictMode>,
)
