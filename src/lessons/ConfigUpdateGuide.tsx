import { useReducer } from 'react'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'
import './NetworkConfigGuides.css'

type Theme = 'light' | 'dark'
type State = { method: 'environment' | 'volume'; source: Theme; delivered: Theme; compared: boolean; message: string }
type Action = { type: 'method'; value: State['method'] } | { type: 'change' | 'refresh' | 'replace' | 'reset' }
export const initialConfig: State = { method: 'environment', source: 'light', delivered: 'light', compared: false, message: 'Change the ConfigMap to compare it with the value delivered to the Pod.' }

export function configUpdateReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'reset': return initialConfig
    case 'method': return { ...initialConfig, method: action.value, message: 'A new example Pod starts with the current example ConfigMap value.' }
    case 'change': return { ...state, source: state.source === 'light' ? 'dark' : 'light', message: state.method === 'environment' ? 'The running container keeps its environment value. Replace the Pod to read the new value.' : 'The mounted file can update after a delay. Use Sync file to model that update.' }
    case 'refresh': return state.method === 'volume'
      ? { ...state, delivered: state.source, compared: state.compared || state.delivered !== state.source, message: 'The example mounted file now has the current value. The application must still read or reload it.' }
      : { ...state, message: 'An environment variable in a running container does not update this way. Replace the Pod.' }
    case 'replace': return { ...state, delivered: state.source, compared: state.compared || state.delivered !== state.source, message: 'The replacement Pod receives the current ConfigMap value in this example.' }
  }
}

export default function ConfigUpdateGuide() {
  const [state, dispatch] = useReducer(configUpdateReducer, initialConfig)
  const podConfig = state.method === 'environment' ? `    env:
    - name: THEME
      valueFrom:
        configMapKeyRef:
          name: theme-settings
          key: theme` : `    volumeMounts:
    - name: settings
      mountPath: /etc/theme
      readOnly: true
  volumes:
  - name: settings
    configMap:
      name: theme-settings`
  const yaml = `apiVersion: v1
kind: ConfigMap
metadata:
  name: theme-settings
  namespace: shop
data:
  theme: ${state.source}
---
apiVersion: v1
kind: Pod
metadata:
  name: theme-viewer
  namespace: shop
spec:
  containers:
  - name: viewer
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
${podConfig}`
  return <section className="network-config-guide" aria-labelledby="config-update-title">
    <div className="lab-heading"><div><small>CONFIGURATION GUIDE · CONFIGMAP</small><h2 id="config-update-title">What happens when settings change?</h2></div></div>
    <p className="lab-intro">Choose how <code>theme-viewer</code> receives the <code>theme</code> setting. Change the ConfigMap, then compare the running Pod with the source.</p>
    <div className="lab-controls"><fieldset><legend>DELIVERY METHOD</legend><div>
      <button type="button" aria-pressed={state.method === 'environment'} onClick={() => dispatch({ type: 'method', value: 'environment' })}>Environment variable</button>
      <button type="button" aria-pressed={state.method === 'volume'} onClick={() => dispatch({ type: 'method', value: 'volume' })}>Mounted file</button>
    </div></fieldset></div>
    <div className="lab-comparison" aria-label="Configuration values">
      <div><b>ConfigMap theme</b><strong>{state.source}</strong><span>Current source value</span></div>
      <div><b>{state.method === 'environment' ? 'Container environment' : 'Mounted file'}</b><strong>{state.delivered}</strong><span>Value delivered to this example Pod</span></div>
    </div>
    <div className="lab-actions">
      <button type="button" onClick={() => dispatch({ type: 'change' })}>Change ConfigMap</button>
      {state.method === 'volume' && <button type="button" onClick={() => dispatch({ type: 'refresh' })}>Sync file</button>}
      <button type="button" onClick={() => dispatch({ type: 'replace' })}>Replace Pod</button>
      <button type="button" onClick={() => dispatch({ type: 'reset' })}>Reset example</button>
    </div>
    <div className="lab-result" role="status"><b>{state.source === state.delivered ? 'Values match' : 'The Pod has the earlier value'}</b><p>{state.message}</p></div>
    <div className="network-config-columns"><pre aria-label="ConfigMap and Pod YAML"><code>{yaml}</code></pre><div className="network-config-details"><h3>Read the configuration</h3><p><b>data.theme</b> holds a non-secret setting.</p><p>{state.method === 'environment' ? <><b>configMapKeyRef</b> reads the key into an environment variable when the container starts.</> : <><b>volumes.configMap</b> projects keys into files under the container's mount path.</>}</p><p>Secrets use separate resources and need access controls; base64 is not encryption.</p></div></div>
    <LessonCoach task="Change the setting, then update what the Pod receives." hint="For an environment variable, replace the Pod. For a mounted file, use Sync file." complete={state.compared} success="You compared the old and updated delivered values."/>
    <p className="lab-source">Simplified example: changing delivery method starts a fresh example. Projected ConfigMap updates are eventual, not instant; subPath mounts do not receive updates this way. An application may need to reload a changed file. This does not change a real cluster.</p>
  </section>
}
