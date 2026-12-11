import { useState } from 'react'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'
import './NetworkConfigGuides.css'

type AccessMode = 'ReadWriteOnce' | 'ReadWriteMany'
type ClaimClass = '' | 'fast'
export function volumeFit(size: number, mode: AccessMode, claimClass: ClaimClass) {
  return { capacityFits: size <= 5, modeFits: mode === 'ReadWriteOnce', classFits: claimClass === '' }
}

export default function VolumeBindingLab() {
  const [size, setSize] = useState(7)
  const [mode, setMode] = useState<AccessMode>('ReadWriteOnce')
  const [claimClass, setClaimClass] = useState<ClaimClass>('')
  const fit = volumeFit(size, mode, claimClass)
  const matches = fit.capacityFits && fit.modeFits && fit.classFits
  const yaml = `apiVersion: v1
kind: PersistentVolume
metadata:
  name: training-pv
spec:
  capacity:
    storage: 5Gi
  accessModes: [ReadWriteOnce]
  persistentVolumeReclaimPolicy: Retain
  storageClassName: ""
  hostPath:
    path: /tmp/training-data
    type: DirectoryOrCreate
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data-claim
  namespace: shop
spec:
  volumeName: training-pv
  storageClassName: "${claimClass}"
  accessModes: [${mode}]
  resources:
    requests:
      storage: ${size}Gi`
  return <div className="concept-lab">
    <div className="lab-heading"><div><small>STATIC STORAGE MATCHING</small><h2>Will this claim fit?</h2></div></div>
    <p className="lab-intro">The available <code>training-pv</code> offers 5 Gi and ReadWriteOnce. Change <code>data-claim</code> and compare its request with the volume.</p>
    <div className="lab-controls">
      <label className="autoscale-range"><span>Requested storage <b>{size} Gi</b></span><input type="range" min="1" max="10" step="1" value={size} aria-label="Requested storage" aria-valuetext={`${size} Gi`} onChange={event => setSize(Number(event.target.value))}/><small><span>1 Gi</span><span>10 Gi</span></small></label>
      <fieldset><legend>REQUESTED ACCESS MODE</legend><div>{(['ReadWriteOnce', 'ReadWriteMany'] as const).map(value => <button type="button" key={value} aria-pressed={mode === value} onClick={() => setMode(value)}>{value}</button>)}</div></fieldset>
      <fieldset><legend>CLAIM STORAGE CLASS</legend><div><button type="button" aria-pressed={claimClass === ''} onClick={() => setClaimClass('')}>No class</button><button type="button" aria-pressed={claimClass === 'fast'} onClick={() => setClaimClass('fast')}>fast</button></div></fieldset>
    </div>
    <div className="lab-comparison" aria-label="Volume and claim comparison">
      <div><b>training-pv</b><strong>5 Gi</strong><span>ReadWriteOnce · no StorageClass</span></div>
      <div><b>data-claim</b><strong>{size} Gi</strong><span>{mode} · {claimClass ? `class ${claimClass}` : 'no StorageClass'}</span></div>
      <div><b>Reclaim policy</b><strong>Retain</strong><span>Manual handling after release</span></div>
    </div>
    <div className={`lab-result ${matches ? 'lab-result-good' : 'lab-result-warning'}`} role="status"><b>{matches ? 'The claim fits this available PV' : 'The claim cannot bind to this PV yet'}</b><p>Capacity: {fit.capacityFits ? 'fits' : 'request is larger than 5 Gi'} · access mode: {fit.modeFits ? 'supported' : 'not offered by this PV'} · StorageClass: {fit.classFits ? 'matches' : 'does not match the PV'}.</p></div>
    <div className="network-config-columns"><pre aria-label="PV and PVC YAML"><code>{yaml}</code></pre><div className="network-config-details"><h3>Follow the fields</h3><p><b>volumeName</b> asks for training-pv; the volume still needs to fit the claim.</p><p><b>storageClassName</b> must match this PV. An explicit empty value selects a volume without a class and disables dynamic provisioning for the claim.</p><p><b>requests.storage</b> is the minimum capacity. The PV may be larger than the claim.</p></div></div>
    <div className="lab-actions"><button type="button" onClick={() => { setSize(7); setMode('ReadWriteOnce'); setClaimClass('') }}>Reset example</button></div>
    <LessonCoach task="Make the claim fit the 5 Gi ReadWriteOnce volume." hint="Lower the request to 5 Gi or less, choose ReadWriteOnce, and select No class." complete={matches} success="The example capacity, access mode and StorageClass now match."/>
    <p className="lab-source">Simplified static binding: the PV is available and no other claim reserves it. A Bound claim does not guarantee a successful mount. The hostPath is for a disposable single-node exercise, not production storage; it is not a backup.</p>
  </div>
}
