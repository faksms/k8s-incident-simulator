import { useReducer } from 'react'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'

type State = { manifest: boolean; api: boolean; running: boolean; mirror: boolean; sawRecreation: boolean; deleted: boolean; message: string }
type Action = { type: 'api' | 'manifest' | 'delete' | 'sync' | 'reset' }
export const initialStaticPod: State = { manifest: true, api: true, running: true, mirror: true, sawRecreation: false, deleted: false, message: 'The local manifest, Pod and mirror are present in this example.' }

export function staticPodReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'reset': return initialStaticPod
    case 'api': return { ...state, api: !state.api, message: state.api ? 'The API is unavailable. The kubelet can still manage this local example Pod.' : 'The API is reachable again. Sync the kubelet to update the mirror.' }
    case 'manifest': return { ...state, manifest: !state.manifest, message: state.manifest ? 'The local manifest was removed. Sync the kubelet to observe the change.' : 'The local manifest was restored. Sync the kubelet to observe the change.' }
    case 'delete':
      if (!state.api) return { ...state, message: 'The API is unavailable, so this example cannot delete the mirror through it.' }
      if (!state.mirror) return { ...state, message: 'There is no mirror Pod to delete in this example.' }
      return { ...state, mirror: false, deleted: state.manifest, message: 'The API mirror was deleted; the local manifest and running Pod did not change.' }
    case 'sync':
      return {
        ...state, running: state.manifest, mirror: state.api ? state.manifest : state.mirror,
        sawRecreation: state.sawRecreation || (state.deleted && state.api && state.manifest && !state.mirror),
        deleted: state.deleted && state.manifest && !state.api,
        message: state.manifest
          ? state.api ? 'The kubelet runs the local Pod and creates its API mirror in this example.' : 'The kubelet runs the local Pod; the API mirror cannot be checked while the API is unavailable.'
          : state.api ? 'The kubelet stops the Pod and removes the mirror in this example.' : 'The kubelet stops the Pod; the API mirror cannot be checked while the API is unavailable.',
      }
  }
}

export default function StaticPodLab() {
  const [state, dispatch] = useReducer(staticPodReducer, initialStaticPod)
  return <div className="concept-lab">
    <div className="lab-heading"><div><small>STATIC POD · KUBELET</small><h2>What controls the Pod?</h2></div></div>
    <p className="lab-intro">The kubelet on <code>control-plane-a</code> watches a local manifest. Delete the API mirror, then let the example kubelet sync.</p>
    <div className="lab-comparison" aria-label="Static Pod state">
      <div><b>Local manifest</b><strong>{state.manifest ? 'Present' : 'Removed'}</strong><span>Read by kubelet</span></div>
      <div><b>Local Pod</b><strong>{state.running ? 'Running' : 'Stopped'}</strong><span>Changes after the example sync</span></div>
      <div><b>API mirror</b><strong>{!state.api ? 'Unknown' : state.mirror ? 'Visible' : 'Absent'}</strong><span>{state.api ? 'API reachable' : 'API unavailable'}</span></div>
    </div>
    <div className="lab-actions">
      <button type="button" onClick={() => dispatch({ type: 'delete' })}>Delete mirror</button>
      <button type="button" onClick={() => dispatch({ type: 'sync' })}>Sync kubelet</button>
      <button type="button" onClick={() => dispatch({ type: 'manifest' })}>{state.manifest ? 'Remove manifest' : 'Restore manifest'}</button>
      <button type="button" aria-pressed={!state.api} onClick={() => dispatch({ type: 'api' })}>{state.api ? 'Make API unavailable' : 'Restore API'}</button>
      <button type="button" onClick={() => dispatch({ type: 'reset' })}>Reset example</button>
    </div>
    <div className="lab-result" role="status"><b>Example state</b><p>{state.message}</p></div>
    <LessonCoach task="Delete the mirror while the manifest is present, then sync the kubelet." hint="Use Delete mirror, then Sync kubelet." complete={state.sawRecreation} success="The local manifest remained, so the example mirror was recreated."/>
    <p className="lab-source">Simplified example: the kubelet and runtime work, the manifest is valid, and the static Pod needs no API objects to start. Sync stands for eventual reconciliation, not an instant guarantee. Real control-plane changes are disruptive.</p>
  </div>
}
