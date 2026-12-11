import { useState } from 'react'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'
import './NetworkConfigGuides.css'

export function memoryAdmission(request: number, limit: number) {
  return { minimum: request >= 128, maximum: limit <= 512, ordered: request <= limit }
}

export default function LimitRangeLab() {
  const [defaults, setDefaults] = useState(false)
  const [request, setRequest] = useState(64)
  const [limit, setLimit] = useState(256)
  const actualRequest = defaults ? 128 : request
  const actualLimit = defaults ? 256 : limit
  const checks = memoryAdmission(actualRequest, actualLimit)
  const allowed = checks.minimum && checks.maximum && checks.ordered
  const yaml = `apiVersion: v1
kind: LimitRange
metadata:
  name: memory-rules
  namespace: shop
spec:
  limits:
  - type: Container
    min:
      memory: 128Mi
    max:
      memory: 512Mi
    defaultRequest:
      memory: 128Mi
    default:
      memory: 256Mi
---
# Container resources in the submitted Pod:
${defaults ? 'resources: {}  # admission supplies the defaults above' : `resources:
  requests:
    memory: ${request}Mi
  limits:
    memory: ${limit}Mi`}`
  return <div className="concept-lab">
    <div className="lab-heading"><div><small>NAMESPACE ADMISSION · LIMITRANGE</small><h2>Will the API accept this container?</h2></div></div>
    <p className="lab-intro">The <code>shop</code> namespace requires at least 128 Mi and at most 512 Mi per container in this example. Choose values or omit them to use the configured defaults.</p>
    <div className="lab-controls">
      <fieldset><legend>CONTAINER RESOURCES</legend><div><button type="button" aria-pressed={!defaults} onClick={() => setDefaults(false)}>Set values</button><button type="button" aria-pressed={defaults} onClick={() => setDefaults(true)}>Use defaults</button></div></fieldset>
      {!defaults && <><label className="autoscale-range"><span>Memory request <b>{request} Mi</b></span><input type="range" min="64" max="640" step="64" value={request} aria-label="Memory request" aria-valuetext={`${request} Mi`} onChange={event => setRequest(Number(event.target.value))}/><small><span>64 Mi</span><span>640 Mi</span></small></label>
      <label className="autoscale-range"><span>Memory limit <b>{limit} Mi</b></span><input type="range" min="64" max="640" step="64" value={limit} aria-label="Memory limit" aria-valuetext={`${limit} Mi`} onChange={event => setLimit(Number(event.target.value))}/><small><span>64 Mi</span><span>640 Mi</span></small></label></>}
    </div>
    <div className="lab-comparison" aria-label="Admission checks"><div><b>Minimum request</b><strong>{checks.minimum ? 'Pass' : 'Fail'}</strong><span>{actualRequest} Mi requested · minimum 128 Mi</span></div><div><b>Maximum limit</b><strong>{checks.maximum ? 'Pass' : 'Fail'}</strong><span>{actualLimit} Mi limit · maximum 512 Mi</span></div><div><b>Request ≤ limit</b><strong>{checks.ordered ? 'Pass' : 'Fail'}</strong><span>Request must not exceed the limit</span></div></div>
    <div className={`lab-result ${allowed ? 'lab-result-good' : 'lab-result-warning'}`} role="status"><b>{allowed ? 'This example passes the memory checks' : 'This example would be rejected'}</b><p>{defaults ? 'Admission supplies the example defaults: request 128 Mi, limit 256 Mi.' : 'The submitted container uses the values you selected.'} Other admission rules can still affect a real request.</p></div>
    <div className="network-config-columns"><pre aria-label="LimitRange and container resources YAML"><code>{yaml}</code></pre><div className="network-config-details"><h3>Follow the fields</h3><p><b>min</b> and <b>max</b> set the example bounds.</p><p><b>defaultRequest</b> and <b>default</b> provide missing values for new containers.</p><p>This is per-container admission, not a namespace-wide ResourceQuota.</p></div></div>
    <div className="lab-actions"><button type="button" onClick={() => { setDefaults(false); setRequest(64); setLimit(256) }}>Reset example</button></div>
    <LessonCoach task="Fix the rejected memory request by using the defaults or selecting valid values." hint="The request must be at least 128 Mi and no more than the limit." complete={allowed} success="The example now passes these memory checks."/>
    <p className="lab-source">Simplified to one container, one LimitRange and memory only. The Pod fragment omits the rest of the Pod manifest. Real namespaces can have other admission rules and quotas.</p>
  </div>
}
