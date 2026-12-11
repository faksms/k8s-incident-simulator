import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'
import './NetworkConfigGuides.css'

type JobState = { successes: number; failures: number; attempts: ('success' | 'failure')[] }
const initialJob: JobState = { successes: 0, failures: 0, attempts: [] }
export function jobStep(state: JobState, result: 'success' | 'failure'): JobState {
  if (state.successes >= 3 || state.failures > 2) return state
  return { successes: state.successes + (result === 'success' ? 1 : 0), failures: state.failures + (result === 'failure' ? 1 : 0), attempts: [...state.attempts, result] }
}
type CronState = { created: number; active: boolean; skipped: number }
export function cronStep(state: CronState, action: 'tick' | 'finish'): CronState {
  if (action === 'finish') return { ...state, active: false }
  if (state.active) return { ...state, skipped: state.skipped + 1 }
  return { ...state, active: true, created: state.created + 1 }
}

const examples = {
  daemonset: `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: node-agent
spec:
  selector:
    matchLabels:
      app: node-agent
  template:
    metadata:
      labels:
        app: node-agent
    spec:
      containers:
      - name: agent
        image: busybox:1.36
        command: ["sh", "-c", "sleep 3600"]`,
  job: `apiVersion: batch/v1
kind: Job
metadata:
  name: report-job
spec:
  completions: 3
  parallelism: 1
  backoffLimit: 2
  template:
    spec:
      restartPolicy: Never
      containers:
      - name: report
        image: busybox:1.36
        command: ["sh", "-c", "echo report ready"]`,
  cronjob: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: report-schedule
spec:
  schedule: "* * * * *"
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: Never
          containers:
          - name: report
            image: busybox:1.36
            command: ["sh", "-c", "sleep 90"]`,
}

export default function WorkloadControllersLab() {
  const reducedMotion = useReducedMotion()
  const [kind, setKind] = useState<keyof typeof examples>('daemonset')
  const [nodes, setNodes] = useState(2)
  const [job, setJob] = useState<JobState>(initialJob)
  const [cron, setCron] = useState<CronState>({ created: 0, active: false, skipped: 0 })
  const finished = job.successes === 3
  const failed = job.failures > 2
  function reset() {
    setKind('daemonset')
    setNodes(2)
    setJob(initialJob)
    setCron({ created: 0, active: false, skipped: 0 })
  }
  return <div className="concept-lab">
    <div className="lab-heading"><div><small>WORKLOAD CONTROLLERS</small><h2>Choose how work is managed</h2></div></div>
    <p className="lab-intro">Compare an agent on nodes, a finite Job, and a scheduled Job. Select a controller, then change its example.</p>
    <div className="lab-controls"><fieldset><legend>CONTROLLER</legend><div>{(['daemonset', 'job', 'cronjob'] as const).map(value => <button key={value} type="button" aria-pressed={kind === value} onClick={() => setKind(value)}>{value === 'daemonset' ? 'DaemonSet' : value === 'job' ? 'Job' : 'CronJob'}</button>)}</div></fieldset></div>
    {kind === 'daemonset' && <>
      <label className="autoscale-range"><span>Eligible nodes <b>{nodes}</b></span><input type="range" min="1" max="4" step="1" value={nodes} aria-label="Eligible nodes" onChange={event => setNodes(Number(event.target.value))}/><small><span>1 node</span><span>4 nodes</span></small></label>
      <div className="lab-comparison" aria-label="DaemonSet result"><div><b>node-agent</b><strong>{nodes}</strong><span>Desired Pods, one per eligible node</span></div></div>
      <div className="controller-node-list" aria-label="Illustrative eligible nodes and their desired agent Pods">{Array.from({ length: nodes }, (_, index) => <div key={index}><b>node-{index + 1}</b><span>Desired: node-agent Pod</span></div>)}</div>
      <div className="lab-result" role="status"><b>{nodes} eligible nodes → {nodes} desired agent Pods</b><p>This example assumes all nodes match and have capacity. Desired Pods may still fail or remain unready.</p></div>
    </>}
    {kind === 'job' && <>
      <div className="lab-comparison" aria-label="Job result"><div><b>Successful Pods</b><strong>{job.successes} / 3</strong><span>One attempt at a time</span></div><div><b>Failed Pods</b><strong>{job.failures}</strong><span>Example backoffLimit: 2</span></div></div>
      <ol className="controller-attempts" aria-label="Job attempt history">{job.attempts.map((result, index) => <motion.li key={index} initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}><b>Attempt {index + 1}</b><span>{result === 'success' ? 'Succeeded' : 'Failed'}</span></motion.li>)}{!finished && !failed && <li><b>Next attempt</b><span>Waiting for a result</span></li>}</ol>
      <div className="lab-actions"><button type="button" disabled={finished || failed} onClick={() => setJob(current => jobStep(current, 'success'))}>Complete an attempt</button><button type="button" disabled={finished || failed} onClick={() => setJob(current => jobStep(current, 'failure'))}>Fail an attempt</button><button type="button" onClick={() => setJob(initialJob)}>Reset Job</button></div>
      <div className={`lab-result ${failed ? 'lab-result-warning' : 'lab-result-good'}`} role="status"><b>{finished ? 'Job complete' : failed ? 'Job failed' : 'Job still working'}</b><p>{finished ? 'Three Pods succeeded in this simplified example.' : failed ? 'Three failed Pods exceeded the example backoff limit.' : 'The controller can create another attempt; success and failure are simulated.'}</p></div>
    </>}
    {kind === 'cronjob' && <>
      <div className="lab-comparison" aria-label="CronJob result"><div><b>Jobs created</b><strong>{cron.created}</strong><span>Each accepted schedule creates one Job</span></div><div><b>Current Job</b><strong>{cron.active ? 'Active' : 'None active'}</strong><span>Forbid prevents overlap</span></div><div><b>Blocked ticks</b><strong>{cron.skipped}</strong><span>Due while a Job was active</span></div></div>
      <div className="lab-actions"><button type="button" onClick={() => setCron(current => cronStep(current, 'tick'))}>Simulate scheduled time</button><button type="button" disabled={!cron.active} onClick={() => setCron(current => cronStep(current, 'finish'))}>Finish active Job</button><button type="button" onClick={() => setCron({ created: 0, active: false, skipped: 0 })}>Reset CronJob</button></div>
      <div className="lab-result" role="status"><b>{cron.active ? 'A Job is active' : 'No Job is active'}</b><p>With Forbid, this example does not start a new Job while the prior Job is active. Real missed runs may start later depending on the starting deadline.</p></div>
    </>}
    <div className="manifest-preview"><b>EXAMPLE MANIFEST · {kind.toUpperCase()}</b><pre aria-label="Controller YAML"><code>{examples[kind]}</code></pre></div>
    <div className="lab-actions"><button type="button" onClick={reset}>Reset example</button></div>
    <LessonCoach task="Select Job, fail one attempt, then complete three attempts." hint="A failed attempt can be retried while the example is within its backoff limit." complete={finished && job.failures === 1} success="The Job reached its completion target after one failed attempt."/>
    <p className="lab-source">Simplified models: every displayed node is eligible; Job attempts run one at a time with restartPolicy Never; CronJob ticks are manual and use Forbid. Real controllers act asynchronously, and retries, deadlines, missed schedules and node conditions affect outcomes.</p>
  </div>
}
