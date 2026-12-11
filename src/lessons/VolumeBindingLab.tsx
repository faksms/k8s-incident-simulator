import { useState } from 'react'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'
import './NetworkConfigGuides.css'

type AccessMode = 'ReadWriteOnce' | 'ReadWriteMany'
export function volumeFit(size: number, mode: AccessMode) {
  return { capacityFits: size <= 5, modeFits: mode === 'ReadWriteOnce' }
}

export default function VolumeBindingLab() {
  const [size, setSize] = useState(7)
  const [mode, setMode] = useState<AccessMode>('ReadWriteOnce')
  const fit = volumeFit(size, mode)
  const matches = fit.capacityFits && fit.modeFits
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
  storageClassName: ""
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
    </div>
    <div className="lab-comparison" aria-label="Volume and claim comparison">
      <div><b>training-pv</b><strong>5 Gi</strong><span>ReadWriteOnce · no StorageClass</span></div>
      <div><b>data-claim</b><strong>{size} Gi</strong><span>{mode} · no StorageClass</span></div>
      <div><b>Reclaim policy</b><strong>Retain</strong><span>Manual handling after release</span></div>
    </div>
    <div className={`lab-result ${matches ? 'lab-result-good' : 'lab-result-warning'}`} role="status"><b>{matches ? 'The claim fits this available PV' : 'The claim cannot bind to this PV yet'}</b><p>Capacity: {fit.capacityFits ? 'fits' : 'request is larger than 5 Gi'} · access mode: {fit.modeFits ? 'supported' : 'not offered by this PV'}. Both resources request no StorageClass.</p></div>
    <div className="network-config-columns"><pre aria-label="PV and PVC YAML"><code>{yaml}</code></pre><div className="network-config-details"><h3>Follow the fields</h3><p><b>volumeName</b> asks for training-pv; the volume still needs to fit the claim.</p><p><b>storageClassName: ""</b> selects a volume without a class and disables dynamic provisioning for this claim.</p><p><b>requests.storage</b> is the minimum capacity. The PV may be larger than the claim.</p></div></div>
    <div className="lab-actions"><button type="button" onClick={() => { setSize(7); setMode('ReadWriteOnce') }}>Reset example</button></div>
    <LessonCoach task="Make the claim fit the 5 Gi ReadWriteOnce volume." hint="Lower the request to 5 Gi or less and choose ReadWriteOnce." complete={matches} success="The example capacity and access mode now match."/>
    <p className="lab-source">Simplified static binding: the PV is available and no other claim reserves it. A Bound claim does not guarantee a successful mount. The hostPath is for a disposable single-node exercise, not production storage; it is not a backup.</p>
  </div>
}
