import { useState } from 'react'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'
import './NetworkConfigGuides.css'

type Settings = { namespace: 'shop' | 'dev'; verb: 'get' | 'delete'; resource: 'pods' | 'secrets'; allowDelete: boolean }
export function rbacExample(settings: Settings) {
  return settings.namespace === 'shop' && settings.resource === 'pods' && (settings.verb === 'get' || settings.allowDelete)
}

export default function RbacConfigGuide() {
  const [settings, setSettings] = useState<Settings>({ namespace: 'dev', verb: 'get', resource: 'pods', allowDelete: false })
  const allowed = rbacExample(settings)
  const yaml = `apiVersion: v1
kind: ServiceAccount
metadata:
  name: student-a
  namespace: shop
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-access
  namespace: shop
rules:
- apiGroups: [""]
  resources: [pods]
  verbs: [get, list${settings.allowDelete ? ', delete' : ''}]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: student-pod-access
  namespace: shop
subjects:
- kind: ServiceAccount
  name: student-a
  namespace: shop
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: pod-access`
  return <section className="network-config-guide" aria-labelledby="rbac-guide-title">
    <div className="lab-heading"><div><small>CONFIGURATION GUIDE · RBAC</small><h2 id="rbac-guide-title">Test a scoped permission</h2></div></div>
    <p className="lab-intro">The RoleBinding grants <code>shop/student-a</code> permissions from <code>pod-access</code> in <code>shop</code>. Change the request and compare it with the rule.</p>
    <div className="lab-controls">
      <fieldset><legend>REQUEST NAMESPACE</legend><div>{(['shop', 'dev'] as const).map(namespace => <button key={namespace} type="button" aria-pressed={settings.namespace === namespace} onClick={() => setSettings(current => ({ ...current, namespace }))}>{namespace}</button>)}</div></fieldset>
      <fieldset><legend>REQUEST ACTION</legend><div>{(['get', 'delete'] as const).map(verb => <button key={verb} type="button" aria-pressed={settings.verb === verb} onClick={() => setSettings(current => ({ ...current, verb }))}>{verb}</button>)}</div></fieldset>
      <fieldset><legend>REQUEST RESOURCE</legend><div>{(['pods', 'secrets'] as const).map(resource => <button key={resource} type="button" aria-pressed={settings.resource === resource} onClick={() => setSettings(current => ({ ...current, resource }))}>{resource}</button>)}</div></fieldset>
      <fieldset><legend>ROLE PERMISSIONS</legend><div><button type="button" aria-pressed={settings.allowDelete} onClick={() => setSettings(current => ({ ...current, allowDelete: !current.allowDelete }))}>{settings.allowDelete ? 'Delete granted' : 'Delete not granted'}</button></div></fieldset>
    </div>
    <div className="network-config-columns"><pre aria-label="RBAC YAML"><code>{yaml}</code></pre><div className="network-config-details"><h3>Follow the grant</h3><p><b>ServiceAccount</b> names the workload identity.</p><p><b>Role</b> lists permitted API resources and verbs.</p><p><b>RoleBinding</b> connects the identity to the Role in <code>shop</code>, not all namespaces.</p><p>Adding <code>delete</code> permits a destructive action. Give it only when needed.</p></div></div>
    <div className={`lab-result ${allowed ? 'lab-result-good' : 'lab-result-warning'}`} role="status"><b>{allowed ? 'This RoleBinding allows the example request' : 'This RoleBinding does not allow the example request'}</b><p><code>{settings.verb} {settings.resource}</code> in <code>{settings.namespace}</code> as <code>shop/student-a</code>.</p></div>
    <LessonCoach task="Allow student-a to get Pods in shop using the read-only Role." hint="Choose shop, get, and pods; do not grant delete." complete={allowed && settings.namespace === 'shop' && settings.verb === 'get' && settings.resource === 'pods' && !settings.allowDelete} success="The namespaced read-only grant matches this request."/>
    <p className="lab-source">This models only the shown RoleBinding and assumes no other grants or authorization systems. A real request can be allowed by another grant; admission and object existence are separate checks. Test actual access with <code>kubectl auth can-i</code>; impersonating another identity requires permission.</p>
  </section>
}
