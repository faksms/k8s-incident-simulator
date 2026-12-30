import { useState } from 'react'
import { ArrowRight, Box, RotateCcw, ShieldCheck, Tags } from 'lucide-react'
import LessonCoach from './LessonCoach'
import {
  buildImage, canaryComplete, canaryFeedback, deployImage, initialDeliveryStrategy, initialImageBuild, pushImage,
  resetDeliveryStrategy, resetImageBuild, rollbackCanary, selectDeliveryStrategy,
  setCanaryErrors, setCanaryWeight, setImageNonRoot, setImageTag, switchBlueGreen,
} from './deliveryModels'
import type { CanaryWeight, ImageTag } from './deliveryModels'
import './ConceptLabs.css'
import './DeliveryLabs.css'

const imageTag = (tag: ImageTag) => `registry.example.com/team/catalog-api:${tag}`

export function ContainerImageLab() {
  const [state, setState] = useState(initialImageBuild)
  const readyToBuild = state.nonRoot && state.tag === '1.4.2' && (state.stage === 'modified' || state.stage === 'source')
  const deployed = state.stage === 'deployed'
  const recipeLocked = state.stage === 'built' || state.stage === 'pushed' || deployed

  return <div className="concept-lab delivery-lab">
    <div className="lab-heading"><div><small>INTERACTIVE LAB - BUILD AND PUBLISH</small><h2>Turn an app change into a deployable image</h2></div><Box size={23}/></div>
    <p className="lab-intro">A Pod can only use an image that its node can obtain. Modify the image recipe, build it locally, publish the exact reference, then update the Deployment.</p>
    <div className="delivery-controls">
      <fieldset><legend>MODIFY THE IMAGE RECIPE</legend>
        <label className="delivery-option"><input type="checkbox" disabled={recipeLocked} checked={state.nonRoot} onChange={event => setState(current => setImageNonRoot(current, event.target.checked))}/><span><b>Run the app as the image's non-root <code>node</code> user</b><small>Editing the Dockerfile changes the build input; it does not rebuild or deploy the image yet.</small></span></label>
      </fieldset>
      <fieldset><legend>CHOOSE THE IMAGE REFERENCE</legend>
        <label className="delivery-option"><input type="radio" name="image-tag" disabled={recipeLocked} checked={state.tag === 'latest'} onChange={() => setState(current => setImageTag(current, 'latest'))}/><span><b>Mutable tag: <code>latest</code></b><small>Easy to move accidentally; existing Pods do not change just because a registry tag moved.</small></span></label>
        <label className="delivery-option"><input type="radio" name="image-tag" disabled={recipeLocked} checked={state.tag === '1.4.2'} onChange={() => setState(current => setImageTag(current, '1.4.2'))}/><span><b>Unique release tag: <code>1.4.2</code></b><small>Clearer rollout identity. A tag can still be overwritten unless the registry enforces immutability; a digest identifies exact image content.</small></span></label>
      </fieldset>
    </div>
    <div className="delivery-recipe"><header><b>DOCKERFILE - TWO-STAGE EXAMPLE</b><span>Source: catalog-api</span></header><pre><code>{`FROM node:22-alpine AS build
WORKDIR /src
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /src/package*.json ./
RUN npm ci --omit=dev
COPY --from=build /src/dist ./dist
${state.nonRoot ? 'USER node' : '# Default user is root unless the base image or recipe changes it'}
CMD ["node", "dist/server.js"]`}</code></pre><p>Illustrative Node app recipe. Keep secrets out of the build context; use a <code>.dockerignore</code>, trusted base images, and dependency/build checks. A non-root image user is one control, not a security guarantee.</p></div>
    <div className="delivery-steps" aria-label="Image delivery steps">
      <div className={state.stage === 'source' || state.stage === 'modified' ? 'active' : 'complete'}><span>1</span><b>Edit recipe</b></div><ArrowRight size={16}/>
      <div className={['built', 'pushed', 'deployed'].includes(state.stage) ? 'complete' : ''}><span>2</span><b>Build</b></div><ArrowRight size={16}/>
      <div className={['pushed', 'deployed'].includes(state.stage) ? 'complete' : ''}><span>3</span><b>Push</b></div><ArrowRight size={16}/>
      <div className={deployed ? 'complete' : ''}><span>4</span><b>Update workload</b></div>
    </div>
    <div className="delivery-image-card"><div><small>IMAGE IN THE DEPLOYMENT</small><b>{deployed ? imageTag(state.tag) : 'registry.example.com/team/catalog-api:1.4.1'}</b><span>{deployed ? 'New Pod template; rollout checked' : 'Current image serves 3 Ready Pods'}</span></div><Tags size={20}/></div>
    <div className="delivery-actions">
      <button type="button" disabled={!readyToBuild} onClick={() => setState(current => buildImage(current))}>Build image</button>
      <button type="button" disabled={state.stage !== 'built'} onClick={() => setState(current => pushImage(current))}>Push to registry</button>
      <button type="button" disabled={state.stage !== 'pushed'} onClick={() => setState(current => deployImage(current))}>Update Deployment</button>
      <button type="button" onClick={() => setState(resetImageBuild())}><RotateCcw size={15}/> Reset</button>
    </div>
    <div className={`lab-result ${deployed ? 'lab-result-good' : 'lab-result-warning'}`} role="status"><b>{deployed ? 'New image is in the Pod template' : state.stage === 'pushed' ? 'Image is available to the cluster' : state.stage === 'built' ? 'Image built locally' : 'Prepare a deployable image'}</b><p>{deployed ? 'The Deployment template now references 1.4.2; its controller creates replacement Pods. In this simplified example they become Ready immediately. Check the real rollout and app health before calling a release successful.' : state.stage === 'pushed' ? 'The registry now has the tagged image. A cluster pull secret may be needed for a private registry.' : state.stage === 'built' ? 'The build exists on this machine only. Push it to a registry reachable by the cluster before updating the Deployment.' : 'Select a distinct release tag and modify the Dockerfile to run as a non-root user before building. A local build alone does not change a running Deployment.'}</p></div>
    <LessonCoach task="Build and publish a modified image, then update the Deployment to the new version tag." hint="Choose 1.4.2, add the non-root user, build, push, and only then change the Pod template. The registry tag and cluster image reference must match." complete={deployed} success="The Deployment now references the published image. Verify availability and application behavior in a real environment."/>
    <p className="lab-source">Simulation only: no Docker build, registry push, or cluster update occurs. Unique tags help identify releases, but registries may permit tag mutation. Kubernetes resolves tags to digests when pulling; <code>imagePullPolicy</code> also matters, and moving a tag does not automatically restart existing Pods. <a href="https://kubernetes.io/docs/concepts/containers/images/" target="_blank" rel="noreferrer">Kubernetes image documentation</a>.</p>
  </div>
}

export function DeploymentStrategyLab() {
  const [state, setState] = useState(initialDeliveryStrategy)
  const canaryWeights: CanaryWeight[] = [10, 50, 100]
  const strategy = state.strategy
  const canaryDone = canaryComplete(state)
  const canaryResult = canaryFeedback(state)

  return <div className="concept-lab delivery-lab">
    <div className="lab-heading"><div><small>INTERACTIVE LAB - RELEASE STRATEGIES</small><h2>Shift production traffic with a safety check</h2></div><ShieldCheck size={23}/></div>
    <p className="lab-intro">Blue/green changes the production Service's selected version. Canary gradually changes weighted routing while you watch signals. Both versions need healthy Pods and compatible data/API changes.</p>
    <fieldset className="delivery-strategy-picker"><legend>CHOOSE A STRATEGY</legend><button type="button" aria-pressed={strategy === 'blue-green'} onClick={() => setState(current => selectDeliveryStrategy(current, 'blue-green'))}>Blue/green</button><button type="button" aria-pressed={strategy === 'canary'} onClick={() => setState(current => selectDeliveryStrategy(current, 'canary'))}>Canary</button><button type="button" onClick={() => setState(resetDeliveryStrategy())}><RotateCcw size={14}/> Reset</button></fieldset>
    {strategy === 'blue-green' ? <>
      <div className="delivery-version-pools">
        {(['blue', 'green'] as const).map(color => <article key={color} className={`delivery-version delivery-${color} ${state.activeColor === color ? 'delivery-serving' : ''}`}><small>{color === 'blue' ? 'CURRENT VERSION' : 'CANDIDATE VERSION'}</small><h3>catalog-{color}</h3><p>Deployment with 3 Ready replicas</p><span>{state.activeColor === color ? 'Receiving production traffic' : 'Running with no production traffic'}</span></article>)}
      </div>
      <div className="delivery-image-card"><div><small>catalog-live SERVICE SELECTOR</small><b>app=catalog, track={state.activeColor}</b><span>Selector switch sends new connections to {state.activeColor} Pods; blue remains available for rollback.</span></div><Tags size={20}/></div>
      <div className="delivery-actions"><button type="button" aria-pressed={state.activeColor === 'green'} onClick={() => setState(current => switchBlueGreen(current))}>{state.activeColor === 'blue' ? 'Switch Service to green' : 'Roll back Service to blue'}</button><button type="button" onClick={() => setState(resetDeliveryStrategy())}><RotateCcw size={15}/> Reset scenario</button></div>
      <div className={`lab-result ${state.activeColor === 'green' ? 'lab-result-good' : ''}`} role="status"><b>{state.activeColor === 'green' ? 'Green is serving new traffic' : 'Blue is serving production traffic'}</b><p>{state.activeColor === 'green' ? 'The Service selector now matches track=green. Keep blue available until the candidate is verified; switching the selector does not gradually split traffic.' : 'The Service selector matches track=blue. Deploy and verify green separately before switching.'}</p></div>
      <LessonCoach task="Switch the catalog-live Service selector to green, then switch it back to blue to practice rollback." hint="The active Service selector, not the Deployment name, determines which labeled Pods are selected." complete={state.activeColor === 'blue' && state.visitedGreen} success="The route has returned to blue. In production, verify endpoints and client behavior after each switch."/>
    </> : <>
      <fieldset className="delivery-metrics"><legend>SIMULATED CANARY SIGNAL</legend><label><input type="radio" name="canary-health" checked={!state.canaryErrors} onChange={() => setState(current => setCanaryErrors(current, false))}/> Healthy signals</label><label><input type="radio" name="canary-health" checked={state.canaryErrors} onChange={() => setState(current => setCanaryErrors(current, true))}/> Elevated errors</label></fieldset>
      <div className="delivery-traffic" role="img" aria-label={`${100 - state.canaryWeight} percent blue, ${state.canaryWeight} percent green configured traffic weight`}><div className="delivery-blue-share" style={{ width: `${100 - state.canaryWeight}%` }}>Blue {100 - state.canaryWeight}%</div><div className="delivery-green-share" style={{ width: `${state.canaryWeight}%` }}>{state.canaryWeight > 0 ? `Canary ${state.canaryWeight}%` : ''}</div></div>
      <label className="delivery-weight-slider">Canary traffic weight: <b>{state.canaryWeight}%</b><input type="range" min={state.canaryWeight} max="100" step="5" value={state.canaryWeight} disabled={state.canaryErrors || state.canaryWeight === 100} aria-label="Canary traffic weight percent" onChange={event => setState(current => setCanaryWeight(current, Number(event.target.value)))}/></label>
      <div className="delivery-weight-actions" aria-label="Common canary promotion steps">
        {canaryWeights.map(weight => <button type="button" key={weight} disabled={state.canaryErrors || weight < state.canaryWeight} aria-pressed={state.canaryWeight === weight} onClick={() => setState(current => setCanaryWeight(current, weight))}>Set canary to {weight}%</button>)}
        <button type="button" disabled={state.canaryWeight === 0} onClick={() => setState(current => rollbackCanary(current))}>Roll back to 0% canary</button>
      </div>
      <div className={`lab-result ${canaryResult.severity === 'warning' ? 'lab-result-warning' : canaryResult.severity === 'good' ? 'lab-result-good' : ''}`} role="status"><b>{canaryResult.title}</b><p>{canaryResult.message}</p></div>
      <LessonCoach task="Increase the canary weight while signals are healthy, or inject elevated errors and roll the canary back to zero." hint="Use 10%, then 50%, then 100% when healthy. If elevated errors appear, the promotion controls stop; roll the weight back to zero." complete={canaryDone} success={state.canaryWeight === 100 ? 'The new version is fully promoted after healthy signals.' : 'The canary was returned to zero weight while the stable version remains available.'}/>
    </>}
    <details className="delivery-yaml"><summary>Show the Kubernetes configuration behind these choices</summary><pre><code>{strategy === 'blue-green' ? `apiVersion: v1
kind: Service
metadata:
  name: catalog-live
  namespace: shop
spec:
  selector:
    app: catalog
    track: ${state.activeColor}
  ports:
    - port: 80
      targetPort: 8080` : `apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: catalog-route
  namespace: shop
spec:
  parentRefs:
    - name: shop-gateway
  hostnames: [catalog.example.com]
  rules:
    - backendRefs:
        - name: catalog-blue
          port: 8080
          weight: ${100 - state.canaryWeight}
        - name: catalog-green
          port: 8080
          weight: ${state.canaryWeight}`}</code></pre></details>
    <p className="lab-source">Illustrative only. Blue/green and canary strategies need separate Deployments or Services, compatible app/data versions, and a functioning routing implementation. HTTPRoute backend weights are relative weights; a controller may not produce an exact observed percentage. A plain Service selector switches versions but does not do gradual weighted routing. <a href="https://gateway-api.sigs.k8s.io/guides/user-guides/traffic-splitting/" target="_blank" rel="noreferrer">Gateway API traffic splitting guide</a>.</p>
  </div>
}
