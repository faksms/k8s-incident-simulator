import { useReducer } from 'react'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'
import './ClusterOperationsLabs.css'

type UpgradeState = {
  stage: number
  target: 'next' | 'skip'
  backup: boolean
  drainAllowed: boolean
  sawBlockedDrain: boolean
  message: string
}
type UpgradeAction =
  | { type: 'target'; value: 'next' | 'skip' }
  | { type: 'backup'; value: boolean }
  | { type: 'drain'; value: boolean }
  | { type: 'advance' }
  | { type: 'reset' }

export const initialUpgrade: UpgradeState = {
  stage: 0, target: 'next', backup: false, drainAllowed: false, sawBlockedDrain: false,
  message: 'Choose a supported target and confirm a tested backup before starting.',
}

export function upgradeReducer(state: UpgradeState, action: UpgradeAction): UpgradeState {
  if (action.type === 'reset') return initialUpgrade
  if (action.type === 'target') return { ...state, target: action.value }
  if (action.type === 'backup') return { ...state, backup: action.value }
  if (action.type === 'drain') return { ...state, drainAllowed: action.value }
  if (state.stage === 0 && state.target === 'skip') return { ...state, message: 'Skipping a minor version is unsupported. Choose the next minor version.' }
  if (state.stage === 0 && !state.backup) return { ...state, message: 'Prepare and test the backup before this example upgrade.' }
  if (state.stage === 2 && !state.drainAllowed) return { ...state, sawBlockedDrain: true, message: 'The example PodDisruptionBudget blocks eviction. Check the workload and budget before continuing.' }
  const messages = [
    'Plan accepted for this example. Upgrade the control plane using the documented steps.',
    'The example control plane is upgraded. Drain worker-a before its kubelet upgrade.',
    'Eligible workload Pods were evicted in this example. Upgrade worker-a.',
    'worker-a is upgraded and checked. Uncordon it to allow new placements.',
    'worker-a is schedulable again. Check system components and application health.',
  ]
  if (state.stage >= messages.length) return state
  return { ...state, stage: state.stage + 1, message: messages[state.stage] }
}

const upgradeActions = ['Check plan', 'Upgrade control plane', 'Drain worker-a', 'Upgrade worker-a', 'Uncordon worker-a']
const upgradeStages = ['Plan', 'Control plane', 'Drain', 'Worker upgrade', 'Uncordon']

export function KubeadmUpgradeLab() {
  const [state, dispatch] = useReducer(upgradeReducer, initialUpgrade)
  return <div className="concept-lab">
    <div className="lab-heading"><div><small>UPGRADE WALKTHROUGH</small><h2>Upgrade without skipping the checks</h2></div></div>
    <p className="lab-intro">This example has one control-plane node and one worker. Check the plan, then follow each stage. The disruption budget starts by blocking the worker drain.</p>
    <div className="lab-controls">
      <fieldset disabled={state.stage > 0}><legend>VERSION TARGET</legend><div>
        <button type="button" aria-pressed={state.target === 'next'} onClick={() => dispatch({ type: 'target', value: 'next' })}>Next minor</button>
        <button type="button" aria-pressed={state.target === 'skip'} onClick={() => dispatch({ type: 'target', value: 'skip' })}>Skip a minor</button>
      </div></fieldset>
      <fieldset disabled={state.stage > 0}><legend>TESTED BACKUP AVAILABLE</legend><div>
        <button type="button" aria-pressed={!state.backup} onClick={() => dispatch({ type: 'backup', value: false })}>No</button>
        <button type="button" aria-pressed={state.backup} onClick={() => dispatch({ type: 'backup', value: true })}>Yes</button>
      </div></fieldset>
      <fieldset><legend>EXAMPLE PDB ALLOWS EVICTION</legend><div>
        <button type="button" aria-pressed={!state.drainAllowed} onClick={() => dispatch({ type: 'drain', value: false })}>No</button>
        <button type="button" aria-pressed={state.drainAllowed} onClick={() => dispatch({ type: 'drain', value: true })}>Yes</button>
      </div></fieldset>
    </div>
    <ol className="operations-timeline" aria-label="Upgrade stages">{upgradeStages.map((stage, index) => <li key={stage} className={index < state.stage ? 'operations-done' : index === state.stage ? 'operations-current' : ''}><b>{index + 1}. {stage}</b><small>{index < state.stage ? 'Done' : index === state.stage ? 'Next' : 'Waiting'}</small></li>)}</ol>
    <div className="lab-result" role="status"><b>{state.stage === 5 ? 'Example complete' : `Next: ${upgradeActions[state.stage]}`}</b><p>{state.message}</p></div>
    <div className="lab-actions">{state.stage < 5 && <button type="button" onClick={() => dispatch({ type: 'advance' })}>{upgradeActions[state.stage]}</button>}<button type="button" onClick={() => dispatch({ type: 'reset' })}>Reset example</button></div>
    <LessonCoach task="Reach the worker drain, see it blocked, then allow eviction and finish." hint="Confirm the backup, advance to Drain, and try it before changing the PDB setting." complete={state.sawBlockedDrain && state.stage === 5} success="You saw the blocked drain and completed the simplified upgrade."/>
    <p className="lab-source">This is an illustrative sequence, not a live upgrade. It assumes every other prerequisite and health check succeeds. A real PDB is not a switch: investigate the workload and follow your change procedure. Control-plane nodes can also require draining; consult the current guide for all node, package, add-on and version-specific steps.</p>
  </div>
}

type SnapshotState = {
  objects: number
  snapshot: number | null
  verified: boolean
  sawLoss: boolean
  message: string
}
type SnapshotAction = { type: 'create' | 'save' | 'verify' | 'restore' | 'reset' }

export const initialSnapshot: SnapshotState = { objects: 1, snapshot: null, verified: false, sawLoss: false, message: 'Save a snapshot, then make a new change to the example cluster.' }

export function snapshotReducer(state: SnapshotState, action: SnapshotAction): SnapshotState {
  switch (action.type) {
    case 'reset': return initialSnapshot
    case 'create': return state.objects >= 5 ? { ...state, message: 'This example holds at most five ConfigMaps. Reset to start over.' } : { ...state, objects: state.objects + 1, message: 'A new ConfigMap was added to the example cluster; an existing snapshot did not change.' }
    case 'save': return { ...state, snapshot: state.objects, verified: false, message: 'The example snapshot now captures the current ConfigMaps. Inspect it before restoring.' }
    case 'verify': return state.snapshot === null ? { ...state, message: 'There is no snapshot to inspect yet.' } : { ...state, verified: true, message: 'The example snapshot was inspected. A status check alone is not a tested recovery.' }
    case 'restore': {
      if (state.snapshot === null) return { ...state, message: 'Save a snapshot before trying to restore it.' }
      if (!state.verified) return { ...state, message: 'Inspect the example snapshot before restoring.' }
      const lost = state.objects > state.snapshot
      return { ...state, objects: state.snapshot, sawLoss: state.sawLoss || lost, message: lost ? 'The cluster state returned to the snapshot. Later ConfigMaps are no longer in this restored state.' : 'The restored state matches the snapshot. Application volume files are outside this model.' }
    }
  }
}

export function EtcdRecoveryLab() {
  const [state, dispatch] = useReducer(snapshotReducer, initialSnapshot)
  return <div className="concept-lab">
    <div className="lab-heading"><div><small>POINT-IN-TIME RECOVERY</small><h2>What does a snapshot bring back?</h2></div></div>
    <p className="lab-intro">The example cluster starts with one ConfigMap. Save and inspect a snapshot, create another ConfigMap, then restore the older snapshot.</p>
    <div className="lab-comparison" aria-label="Example cluster and snapshot">
      <div><b>Live cluster state</b><strong>{state.objects}</strong><span>ConfigMap{state.objects === 1 ? '' : 's'}</span></div>
      <div><b>Saved snapshot</b><strong>{state.snapshot === null ? '—' : state.snapshot}</strong><span>{state.snapshot === null ? 'Not saved' : state.verified ? 'Inspected' : 'Not inspected'}</span></div>
      <div><b>Application volume</b><strong>Separate</strong><span>Not included in etcd snapshot</span></div>
    </div>
    <div className="snapshot-objects" aria-label="Example ConfigMaps in the cluster and snapshot">
      <div><b>Live ConfigMaps</b><div>{Array.from({ length: state.objects }, (_, index) => <span key={index}>config-{index + 1}</span>)}</div></div>
      <div><b>Saved copies</b><div>{state.snapshot === null ? <small>No snapshot yet</small> : Array.from({ length: state.snapshot }, (_, index) => <span key={index}>config-{index + 1}</span>)}</div></div>
    </div>
    <div className="lab-actions">
      <button type="button" onClick={() => dispatch({ type: 'create' })}>Create ConfigMap</button>
      <button type="button" onClick={() => dispatch({ type: 'save' })}>Save snapshot</button>
      <button type="button" onClick={() => dispatch({ type: 'verify' })}>Inspect snapshot</button>
      <button type="button" onClick={() => dispatch({ type: 'restore' })}>Restore snapshot</button>
      <button type="button" onClick={() => dispatch({ type: 'reset' })}>Reset example</button>
    </div>
    <div className="lab-result" role="status"><b>Example result</b><p>{state.message}</p></div>
    <LessonCoach task="Save and inspect a snapshot, create a ConfigMap, then restore the snapshot." hint="A snapshot does not update when you later add an object." complete={state.sawLoss} success="The later ConfigMap was absent from the restored point in time."/>
    <p className="lab-source">This models only the count of example ConfigMaps. It does not run etcd, validate a file, restore a cluster, or predict the state of application volume data. A real restore is disruptive and needs a tested, version-specific recovery plan.</p>
  </div>
}
