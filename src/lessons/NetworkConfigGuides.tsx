import { useState } from 'react'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'
import './NetworkConfigGuides.css'

type PolicySettings = { allowedRole: 'api' | 'worker'; port: 5432 | 6379 }
export function policyConfigResult(settings: PolicySettings) {
  return { peerMatches: settings.allowedRole === 'api', portMatches: settings.port === 5432 }
}

export function NetworkPolicyConfigGuide() {
  const [settings, setSettings] = useState<PolicySettings>({ allowedRole: 'worker', port: 5432 })
  const result = policyConfigResult(settings)
  const allowed = result.peerMatches && result.portMatches
  const yaml = `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-db
  namespace: shop
spec:
  podSelector:
    matchLabels:
      role: db
  policyTypes: [Ingress]
  ingress:
  - from:
    - podSelector:
        matchLabels:
          role: ${settings.allowedRole}
    ports:
    - protocol: TCP
      port: ${settings.port}`
  return <section className="network-config-guide" aria-labelledby="policy-config-title">
    <div className="lab-heading"><div><small>CONFIGURATION GUIDE · NETWORK POLICY</small><h2 id="policy-config-title">Build an ingress rule</h2></div></div>
    <p className="lab-intro">This is a separate example with its own settings; it does not change the diagram above. In namespace <code>shop</code>, <code>api-pod</code> has label <code>role=api</code> and connects to <code>db-pod</code> on TCP port 5432. Change the policy and watch the YAML and decision update.</p>
    <div className="lab-controls">
      <fieldset><legend>ALLOW SOURCE LABEL</legend><div>{(['api', 'worker'] as const).map(role => <button type="button" key={role} aria-pressed={settings.allowedRole === role} onClick={() => setSettings(current => ({ ...current, allowedRole: role }))}>role={role}</button>)}</div></fieldset>
      <fieldset><legend>ALLOW DESTINATION TCP PORT</legend><div>{([5432, 6379] as const).map(port => <button type="button" key={port} aria-pressed={settings.port === port} onClick={() => setSettings(current => ({ ...current, port }))}>{port}</button>)}</div></fieldset>
    </div>
    <div className="network-config-columns">
      <pre aria-label="NetworkPolicy YAML"><code>{yaml}</code></pre>
      <div className="network-config-details"><h3>Read the rule</h3><p><b>podSelector</b> selects <code>db-pod</code>, the destination protected by this policy.</p><p><b>from.podSelector</b> allows Pods with <code>role={settings.allowedRole}</code> in the same namespace.</p><p><b>ports</b> allows TCP {settings.port} on the destination.</p></div>
    </div>
    <div className={`lab-result ${allowed ? 'lab-result-good' : 'lab-result-warning'}`} role="status"><b>{allowed ? 'This ingress rule allows the example connection' : 'This ingress rule does not allow the example connection'}</b><p>Source label: {result.peerMatches ? 'matches' : 'does not match'} · destination port: {result.portMatches ? 'matches' : 'does not match'}.</p></div>
    <LessonCoach task="Allow api-pod to reach db-pod on port 5432." hint="Select role=api and TCP port 5432." complete={allowed} success="Both the allowed source and destination port match."/>
    <p className="lab-source">Assumes an enforcing plugin, no other policies, and unrestricted source egress. This only evaluates the shown ingress policy for this connection; DNS, application health and other network controls are separate.</p>
  </section>
}

type RouteSettings = { parent: 'shop-gw' | 'other-gw'; host: 'shop.example' | 'other.example'; port: 8080 | 9090 }
export function routeConfigResult(settings: RouteSettings) {
  return { parentMatches: settings.parent === 'shop-gw', hostMatches: settings.host === 'shop.example', portMatches: settings.port === 8080 }
}

export function GatewayConfigGuide() {
  const [settings, setSettings] = useState<RouteSettings>({ parent: 'other-gw', host: 'shop.example', port: 8080 })
  const result = routeConfigResult(settings)
  const ready = result.parentMatches && result.hostMatches && result.portMatches
  const yaml = `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: shop-gw
  namespace: shop
spec:
  gatewayClassName: training-gateway
  listeners:
  - name: web
    protocol: HTTPS
    port: 443
    hostname: shop.example
    tls:
      mode: Terminate
      certificateRefs:
      - name: shop-tls
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop-route
  namespace: shop
spec:
  parentRefs:
  - name: ${settings.parent}
  hostnames: [${settings.host}]
  rules:
  - backendRefs:
    - name: shop
      port: ${settings.port}`
  return <section className="network-config-guide" aria-labelledby="gateway-config-title">
    <div className="lab-heading"><div><small>CONFIGURATION GUIDE · GATEWAY API</small><h2 id="gateway-config-title">Connect a route to its Gateway</h2></div></div>
    <p className="lab-intro">This is a separate example with its own settings; it does not change the diagram above. The Gateway listens for <code>shop.example</code>. The <code>shop</code> Service exposes port 8080. Adjust the HTTPRoute so the example request reaches the right Service.</p>
    <div className="lab-controls">
      <fieldset><legend>HTTPROUTE PARENT</legend><div>{(['shop-gw', 'other-gw'] as const).map(parent => <button type="button" key={parent} aria-pressed={settings.parent === parent} onClick={() => setSettings(current => ({ ...current, parent }))}>{parent}</button>)}</div></fieldset>
      <fieldset><legend>HTTPROUTE HOSTNAME</legend><div>{(['shop.example', 'other.example'] as const).map(host => <button type="button" key={host} aria-pressed={settings.host === host} onClick={() => setSettings(current => ({ ...current, host }))}>{host}</button>)}</div></fieldset>
      <fieldset><legend>BACKEND SERVICE PORT</legend><div>{([8080, 9090] as const).map(port => <button type="button" key={port} aria-pressed={settings.port === port} onClick={() => setSettings(current => ({ ...current, port }))}>{port}</button>)}</div></fieldset>
    </div>
    <div className="network-config-columns"><pre aria-label="Gateway and HTTPRoute YAML"><code>{yaml}</code></pre><div className="network-config-details"><h3>Follow the references</h3><p><b>gatewayClassName</b> identifies the controller's class; a working implementation is required.</p><p><b>parentRefs</b> attaches the route to a Gateway that allows it. The route and listener hostnames must overlap.</p><p><b>backendRefs.port</b> is the Service port, not necessarily its targetPort.</p></div></div>
    <div className={`lab-result ${ready ? 'lab-result-good' : 'lab-result-warning'}`} role="status"><b>{ready ? 'The example route matches' : 'The example route needs changes'}</b><p>Parent: {result.parentMatches ? 'matches' : 'wrong Gateway'} · hostname: {result.hostMatches ? 'matches' : 'does not match'} · Service port: {result.portMatches ? 'matches' : 'not found'}.</p></div>
    <LessonCoach task="Connect shop-route to shop-gw and the shop Service." hint="Use shop-gw, shop.example, and port 8080." complete={ready} success="The example parent, hostname and Service port match."/>
    <p className="lab-source">Illustrative manifests: they require Gateway API CRDs, a compatible controller, a configured GatewayClass and a valid shop-tls Secret. The Service and ready endpoints are assumed to exist. Check real Gateway and HTTPRoute conditions before testing traffic.</p>
  </section>
}
