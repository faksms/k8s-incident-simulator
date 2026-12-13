import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Activity, ArrowRight, Boxes, CirclePause, Database, FileCode2, Globe, KeyRound, Network, Play, RotateCcw, Server, ShieldCheck } from 'lucide-react'
import type { Material } from './LearningMaterials'
import './ExtendedLessons.css'

type Step = { title: string; detail: string }
export type ExtendedLesson = {
  id: string
  title: string
  body: string
  takeaway: string
  keywords: string
  steps: Step[]
  diagram: { nodes: [string, string, string]; links: [string, string] }
  material: Material
}

export const extendedLessons: ExtendedLesson[] = [
  {
    id: 'getting-started', title: 'Getting started with a cluster',
    body: 'Learn how kubectl uses a kubeconfig file to connect to a Kubernetes cluster.',
    takeaway: 'Before you make a change, check which cluster and account kubectl will use.', keywords: 'setup installation minikube kind context kubectl',
    diagram: { nodes: ['Cluster', 'Context', 'kubectl'], links: ['select target', 'inspect'] },
    steps: [
      { title: 'Choose a cluster', detail: 'For practice, make a temporary cluster with a tool such as kind. Or use a cluster provided by your organization. Follow its setup guide.' },
      { title: 'Select a context', detail: 'A context is a saved choice of cluster and user. It can also set a default namespace. Check the context before you make changes.' },
      { title: 'Inspect the cluster', detail: 'Use kubectl to view nodes and apps. You need a working connection and permission to see them.' },
    ],
    material: {
      title: 'Your first cluster workflow', objective: 'Check which cluster you are using before you create anything.',
      concepts: [
        { term: 'Local or managed', detail: 'A local cluster runs on your computer and is useful for practice. A cloud provider may manage some parts of a managed cluster. Setup steps can differ.' },
        { term: 'kubeconfig', detail: 'kubectl reads the cluster address and login details from a kubeconfig file. Its context selects the cluster and user.' },
        { term: 'Manifest', detail: 'A manifest is a file that describes the Kubernetes objects you want. Check the cluster and read the file before you run kubectl apply.' },
      ],
      exampleLabel: 'CHECK YOUR TARGET', example: 'kubectl config current-context\nkubectl cluster-info\nkubectl get nodes\nkubectl get pods --all-namespaces',
      question: 'What should you check before applying a manifest?', options: ['The current context and intended target cluster', 'Only the local operating system version', 'Whether every Pod has a public IP'], answer: 0,
      explanation: 'The current context identifies the cluster and user kubectl will use. Confirm it before making changes.',
    },
  },
  {
    id: 'namespaces', title: 'Namespaces & isolation',
    body: 'Learn how namespaces group Kubernetes objects and help keep teams’ work separate.',
    takeaway: 'A namespace helps organize objects, but it does not secure them by itself.', keywords: 'namespace context isolation teams',
    diagram: { nodes: ['Namespace', 'Target', 'Controls'], links: ['scope', 'protect'] },
    steps: [
      { title: 'Group objects', detail: 'A namespace is a named group for Kubernetes objects. Two namespaces can each contain a Service named api.' },
      { title: 'Choose a namespace', detail: 'Use -n to choose a namespace for a command. Your context can also set a default namespace.' },
      { title: 'Add protection', detail: 'Use access rules, resource limits, and network policies when needed. A namespace alone does not block traffic.' },
    ],
    material: {
      title: 'Organize workloads safely', objective: 'Learn what namespaces do and what extra protections you may need.',
      concepts: [
        { term: 'Scope', detail: 'Pods, Services, and ConfigMaps can belong to a namespace. Nodes are shared across the cluster.' },
        { term: 'Access and traffic', detail: 'Use RBAC rules to control who can use the Kubernetes API. Use NetworkPolicy to limit Pod traffic, if the network system supports it.' },
        { term: 'Resource limits', detail: 'ResourceQuota and LimitRange can limit how many resources a namespace uses. They do not block network traffic.' },
      ],
      exampleLabel: 'INSPECT NAMESPACES', example: 'kubectl get namespaces\nkubectl get pods -n default\nkubectl api-resources --namespaced=false',
      question: 'Does creating a namespace automatically block traffic from other namespaces?', options: ['Yes, all cross-namespace traffic is blocked', 'No; use appropriate network policies and a supporting network plugin', 'Yes, but only for Services'], answer: 1,
      explanation: 'Namespaces do not automatically block network traffic. NetworkPolicy needs enforcement by the cluster network implementation.',
    },
  },
  {
    id: 'dns', title: 'Service discovery & DNS',
    body: 'See how a Pod looks up a Service by name.',
    takeaway: 'Finding a Service by name does not prove that its app is working.', keywords: 'dns coredns fqdn discovery endpoints',
    diagram: { nodes: ['Client Pod', 'Cluster DNS', 'Service + endpoint'], links: ['lookup', 'resolve'] },
    steps: [
      { title: 'Ask for a name', detail: 'A Pod asks cluster DNS to find a Service. A short name usually looks for a Service in the same namespace.' },
      { title: 'Get an address', detail: 'DNS returns the Service address. A headless Service has no single address, so DNS returns the addresses of its Pods.' },
      { title: 'Check the app', detail: 'A name can resolve even when no Pod is ready or the app is listening on the wrong port.' },
    ],
    material: {
      title: 'Names, addresses, and endpoints', objective: 'Check both name lookup and the app behind the Service.',
      concepts: [
        { term: 'Service names', detail: 'Each Service has a DNS name. Add its namespace when you look it up from another namespace.' },
        { term: 'Headless Services', detail: 'A headless Service has clusterIP: None. DNS returns the addresses of its Pods instead of one shared address.' },
        { term: 'Troubleshooting', detail: 'Check DNS in the Pod, the Service, its ready Pods, and the app port. This helps you find where the problem starts.' },
      ],
      exampleLabel: 'INSPECT DISCOVERY', example: 'kubectl get svc -n default\nkubectl get endpointslices -n default\nkubectl get pods -n kube-system -l k8s-app=kube-dns',
      question: 'The Service name works, but requests fail. What should you check next?', options: ['The Service’s ready Pods and the app port', 'Only the node name', 'The DNS name of etcd'], answer: 0,
      explanation: 'DNS found the Service. Now check that it has ready Pods and sends traffic to the right app port.',
    },
  },
  {
    id: 'storage', title: 'Persistent storage',
    body: 'Follow a workload’s request for storage and see how Kubernetes connects it to a volume.',
    takeaway: 'A storage request does not guarantee that data is backed up or available everywhere.', keywords: 'volume pv pvc storageclass csi persistent',
    diagram: { nodes: ['PVC request', 'PersistentVolume', 'Pod mount'], links: ['bind', 'mount'] },
    steps: [
      { title: 'Request storage', detail: 'A PersistentVolumeClaim (PVC) asks for storage space and says how it needs to be used.' },
      { title: 'Find or create a volume', detail: 'Kubernetes connects the claim to a matching PersistentVolume (PV). A storage driver can create a new volume if needed.' },
      { title: 'Use the storage', detail: 'A Pod uses the claim to mount storage into a container. Deleting the Pod does not delete the claim.' },
    ],
    material: {
      title: 'Claims, volumes, and storage classes', objective: 'Learn how a Pod gets storage and what happens when the Pod is replaced.',
      concepts: [
        { term: 'PVC and PV', detail: 'A PVC is a request for storage. A PV is the storage that can meet that request. Binding connects the two.' },
        { term: 'StorageClass and CSI', detail: 'A StorageClass describes how to make storage. A CSI driver connects Kubernetes to a storage system.' },
        { term: 'When storage is deleted', detail: 'The reclaim policy controls what happens to storage after its claim is deleted. Keep a separate backup and test how to restore it.' },
      ],
      exampleLabel: 'INSPECT STORAGE', example: 'kubectl get storageclass\nkubectl get pvc,pv\nkubectl describe pvc <claim-name>',
      question: 'What does a PVC represent?', options: ['A workload’s request for storage', 'A backup of all app data', 'A network plugin'], answer: 0,
      explanation: 'A PVC requests storage with particular properties; it binds to a suitable PV.',
    },
  },
  {
    id: 'configuration', title: 'ConfigMaps & Secrets',
    body: 'Learn how to give an app settings and private values.',
    takeaway: 'Base64 does not hide a Secret. Limit who can read it and enable encryption at rest.', keywords: 'configmap secret environment variables configuration encryption',
    diagram: { nodes: ['ConfigMap', 'Secret', 'Pod'], links: ['separate values', 'consume'] },
    steps: [
      { title: 'Store app settings', detail: 'Use a ConfigMap for settings that are not private. Keep these settings outside the container image.' },
      { title: 'Protect private values', detail: 'Use a Secret for private data. Limit access with RBAC and turn on encryption at rest.' },
      { title: 'Give values to a Pod', detail: 'A Pod can read values as environment variables or files. A running container does not get new environment values when the source changes.' },
    ],
    material: {
      title: 'Configuration without rebuilding images', objective: 'Choose how an app gets settings and protect private values.',
      concepts: [
        { term: 'ConfigMap', detail: 'Use a ConfigMap for settings that are safe to share. A Pod can read them as environment variables or files.' },
        { term: 'Secret', detail: 'Kubernetes may show Secret data as base64 text. Base64 is easy to decode, so it is not encryption. Limit access and enable encryption at rest.' },
        { term: 'Updates', detail: 'A mounted file may update after a short delay. A file mounted with subPath will not update this way. Replace the container to change its environment variables.' },
      ],
      exampleLabel: 'INSPECT CONFIGURATION METADATA', example: 'kubectl get configmaps\nkubectl get secrets\nkubectl describe configmap <configmap-name>',
      question: 'Does base64-encoded Secret data stay private?', options: ['Yes, base64 is encryption', 'No, base64 can be decoded', 'Only when used as an environment variable'], answer: 1,
      explanation: 'Base64 changes how data looks; it does not protect it. Limit access and enable encryption at rest.',
    },
  },
  {
    id: 'statefulsets', title: 'StatefulSets & identity',
    body: 'See how a StatefulSet gives each Pod a steady name and its own storage request.',
    takeaway: 'Steady names and storage help some apps, but they are not backups.', keywords: 'statefulset ordinal headless service volume claim database',
    diagram: { nodes: ['StatefulSet', 'Headless Service', 'Pod + PVC'], links: ['discovery', 'identity & data'] },
    steps: [
      { title: 'Give Pods steady names', detail: 'A StatefulSet gives Pods numbered names, such as database-0 and database-1. A replacement keeps the same name.' },
      { title: 'Find each Pod', detail: 'A headless Service gives each StatefulSet Pod its own DNS name so other Pods can find it.' },
      { title: 'Give each Pod storage', detail: 'volumeClaimTemplates can make a storage request for each Pod. Before you scale down or delete it, check what will happen to its storage.' },
    ],
    material: {
      title: 'Stable identity and per-Pod storage', objective: 'Learn why some apps need steady Pod names and separate storage.',
      concepts: [
        { term: 'Numbered names', detail: 'StatefulSet Pods have steady numbered names. If a Pod is replaced, the new one uses the same name.' },
        { term: 'Network name', detail: 'A headless Service gives each Pod a DNS name that other Pods can use.' },
        { term: 'Storage lifecycle', detail: 'A Pod’s storage request may remain after the Pod is deleted. Check the storage cleanup rules, and keep a separate backup.' },
      ],
      exampleLabel: 'INSPECT STATEFUL WORKLOADS', example: 'kubectl get statefulsets\nkubectl get pods,pvc\nkubectl describe statefulset <name>',
      question: 'What does a StatefulSet give its Pods that a Deployment usually does not?', options: ['Steady numbered names and separate storage requests', 'Automatic database backups', 'Protection from every storage failure'], answer: 0,
      explanation: 'StatefulSets can give each Pod a steady name and its own storage request. The app still needs backups and a recovery plan.',
    },
  },
  {
    id: 'api', title: 'The Kubernetes API',
    body: 'Follow a request to the API server and see how Kubernetes responds.',
    takeaway: 'The API records what you want. Controllers keep working to make it happen.', keywords: 'api server manifest spec status admission custom resource crd',
    diagram: { nodes: ['kubectl', 'API server', 'Controller'], links: ['request', 'reconcile'] },
    steps: [
      { title: 'Send a request', detail: 'kubectl sends your request to the API server. The request says which object you want to view or change.' },
      { title: 'Check the request', detail: 'The API server checks your access and validates the request. It can accept or reject the change.' },
      { title: 'Watch what happens', detail: 'Controllers keep working to reach the new state. Check status and events; an accepted request does not mean the app is ready.' },
    ],
    material: {
      title: 'Objects and API requests', objective: 'See the difference between a saved request and a running app.',
      concepts: [
        { term: 'Objects', detail: 'An API object is a record in Kubernetes. Its spec says what you want; its status says what is happening now.' },
        { term: 'Admission checks', detail: 'Before saving a change, Kubernetes can run extra checks. These checks can allow, reject, or change the request.' },
        { term: 'Custom resource types', detail: 'A CustomResourceDefinition (CRD) adds a new kind of object. A controller can then act on objects of that kind.' },
      ],
      exampleLabel: 'EXPLORE THE API', example: 'kubectl api-resources\nkubectl explain deployment.spec\nkubectl get deployment <name> -o yaml',
      question: 'If the API accepts a Deployment, are all its Pods ready right away?', options: ['Yes, the API waits for every Pod', 'No, check the Pods’ status while Kubernetes starts them', 'Yes, unless DNS is off'], answer: 1,
      explanation: 'The API can save the Deployment before the Pods are ready. Check their status to see what happens next.',
    },
  },
  {
    id: 'rbac', title: 'API access & RBAC',
    body: 'Learn how Kubernetes checks who is making a request and what they are allowed to do.',
    takeaway: 'Give each user or app only the access it needs.', keywords: 'authentication authorization role rolebinding serviceaccount permissions rbac',
    diagram: { nodes: ['Identity', 'Authorization', 'RoleBinding'], links: ['authenticate', 'grant scope'] },
    steps: [
      { title: 'Check who you are', detail: 'The API server checks who sent the request. It could be a person or an app using a ServiceAccount.' },
      { title: 'Check what you can do', detail: 'RBAC checks whether that user or app can take the requested action, such as reading Pods.' },
      { title: 'Give access', detail: 'A RoleBinding gives access in one namespace. A ClusterRoleBinding gives access across the cluster.' },
    ],
    material: {
      title: 'Give only the access needed', objective: 'Learn who can make an API request and what they are allowed to do.',
      concepts: [
        { term: 'Authentication and authorization', detail: 'Authentication checks who you are. Authorization checks what you are allowed to do.' },
        { term: 'Roles and bindings', detail: 'A Role lists allowed actions. A RoleBinding gives those permissions in one namespace. It can use a ClusterRole but still stay in that namespace.' },
        { term: 'ServiceAccounts', detail: 'Apps use ServiceAccounts as their identity. Give them only the permissions they need. Do not mount an access token into a Pod that does not need one.' },
      ],
      exampleLabel: 'CHECK ACCESS', example: 'kubectl auth can-i get pods -n default\nkubectl get roles,rolebindings -n default\nkubectl get serviceaccounts -n default',
      question: 'If a RoleBinding uses a ClusterRole, where does it give access?', options: ['Only in the RoleBinding’s namespace', 'Across the whole cluster', 'To every Pod’s network'], answer: 0,
      explanation: 'A RoleBinding gives access only in its namespace, even if it uses a ClusterRole.',
    },
  },
  {
    id: 'security', title: 'Threat modeling & production security',
    body: 'Find what needs protection, think about what could go wrong, and choose ways to lower the risk.',
    takeaway: 'Use several protections. No single setting can stop every problem.', keywords: 'security threats pod security admission policy network supply chain hardening',
    diagram: { nodes: ['Assets', 'Threats', 'Defenses'], links: ['assess', 'mitigate'] },
    steps: [
      { title: 'Know what to protect', detail: 'List private data, app identities, container images, and access to the control plane. Note where people or systems can enter.' },
      { title: 'Think about risks', detail: 'Ask what could happen if an attacker gets into a container, finds a password, uses an unsafe image, or has too much API access.' },
      { title: 'Use several protections', detail: 'Limit account access, restrict Pods, control network traffic, update images, review audit logs, and test recovery.' },
    ],
    material: {
      title: 'Use several layers of security', objective: 'Choose protections that lower the chance and impact of an attack.',
      concepts: [
        { term: 'Threat modeling', detail: 'List what matters, what could go wrong, and how to lower each risk. Review the list when the system changes.' },
        { term: 'Protect Pods', detail: 'Use Pod Security Standards where they fit. Run containers as a non-root user, remove powers they do not need, and avoid privileged containers.' },
        { term: 'Use several defenses', detail: 'Limit account access, enforce network rules, check and update images, review audit logs, and test backups. One control cannot stop every threat.' },
        { term: 'Current guidance', detail: 'Kubernetes removed PodSecurityPolicy in version 1.25. Use supported tools such as Pod Security Admission or a policy engine.' },
      ],
      exampleLabel: 'INSPECT SECURITY POSTURE', example: 'kubectl get namespace --show-labels\nkubectl auth can-i list secrets -n default\nkubectl get networkpolicy -A',
      question: 'Do namespaces alone protect apps from every security risk?', options: ['Yes, namespaces stop every threat', 'No, add access, Pod, and network protections', 'Yes, PodSecurityPolicy is in every cluster'], answer: 1,
      explanation: 'Namespaces help organize objects, but they are not full security barriers. Add protections that fit your cluster.',
    },
  },
  {
    id: 'terminology', title: 'Kubernetes terminology',
    body: 'Learn common Kubernetes words and see how its main objects work together.',
    takeaway: 'A Deployment manages ReplicaSets, which manage Pods. A Service helps other apps reach them.', keywords: 'glossary terminology vocabulary definitions objects replicaset service types clusterip nodeport loadbalancer',
    diagram: { nodes: ['Manifest', 'Workload', 'Service + PVC'], links: ['declare', 'connect'] },
    steps: [
      { title: 'Describe what you want', detail: 'A manifest is a file that describes Kubernetes objects. The spec says what you want; the status says what is happening now.' },
      { title: 'Run an app', detail: 'A Deployment manages ReplicaSets. A ReplicaSet creates or removes Pods to reach the requested number. Each Pod runs one or more containers.' },
      { title: 'Connect and save data', detail: 'A Service helps apps find and reach each other. A PersistentVolumeClaim asks Kubernetes for storage.' },
    ],
    material: {
      title: 'Kubernetes words made simple', objective: 'Learn the main Kubernetes words and how they fit together.',
      concepts: [
        { term: 'Cluster and node', detail: 'A cluster is a group of machines. The control plane manages it; worker nodes run Pods.' },
        { term: 'Object and manifest', detail: 'An object is a record stored by the Kubernetes API. A manifest is a file that describes an object, often in YAML.' },
        { term: 'Controller', detail: 'A controller checks what is running and compares it with what you asked for. It keeps trying to make them match.' },
        { term: 'Deployment → ReplicaSet → Pod', detail: 'A Deployment manages app updates and ReplicaSets. A ReplicaSet keeps the requested number of Pods running. Each Pod can contain one or more containers.' },
        { term: 'Service', detail: 'A Service gives an app a steady address. It uses labels to find Pods and normally sends traffic only to ready Pods.' },
        { term: 'Namespace and context', detail: 'A namespace groups objects. A kubeconfig context tells kubectl which cluster and user to use, and can set a default namespace.' },
      ],
      exampleLabel: 'DISCOVER RESOURCE TYPES', example: 'kubectl api-resources\nkubectl explain pod\nkubectl explain service.spec',
      question: 'What does a controller do?', options: ['Keeps checking and tries to match what is running to what you asked for', 'Finds a Service name in DNS', 'Hides data with base64'], answer: 0,
      explanation: 'A controller keeps checking the current state and works to make it match the requested state.',
    },
  },
]

export function ExtendedLessonScene({ lesson }: { lesson: ExtendedLesson }) {
  const [step, setStep] = useState(0)
  const reducedMotion = useReducedMotion()
  const [playing, setPlaying] = useState(() => !reducedMotion)
  useEffect(() => {
    if (reducedMotion) setPlaying(false)
  }, [reducedMotion])
  useEffect(() => {
    if (!playing || reducedMotion) return
    const timer = window.setTimeout(() => setStep(current => (current + 1) % lesson.steps.length), 8000)
    return () => window.clearTimeout(timer)
  }, [playing, reducedMotion, step, lesson.steps.length])
  function selectStep(index: number) {
    setPlaying(false)
    setStep(index)
  }
  const diagramIcons: Record<string, [typeof Server, typeof Server, typeof Server]> = {
    'getting-started': [Server, FileCode2, Activity],
    namespaces: [Boxes, FileCode2, ShieldCheck],
    dns: [Boxes, Globe, Network],
    storage: [FileCode2, Database, Boxes],
    configuration: [FileCode2, KeyRound, Boxes],
    statefulsets: [Server, Network, Database],
    api: [FileCode2, Server, Activity],
    rbac: [KeyRound, ShieldCheck, FileCode2],
    security: [Database, Activity, ShieldCheck],
    terminology: [FileCode2, Boxes, Network],
    kubeadm: [Server, Activity, Network],
    'cluster-lifecycle': [Server, Activity, ShieldCheck],
    'cluster-extensions': [Network, Server, Database],
    'helm-kustomize': [FileCode2, Boxes, Activity],
    operators: [FileCode2, Activity, Boxes],
    scheduling: [FileCode2, Activity, Server],
    autoscaling: [Activity, Server, Boxes],
    rollouts: [FileCode2, Boxes, Activity],
    'service-types': [Globe, Network, Boxes],
    'network-policy': [ShieldCheck, Network, Boxes],
    gateway: [Globe, Network, Boxes],
    provisioning: [FileCode2, Database, Boxes],
    'cluster-troubleshooting': [Server, Activity, ShieldCheck],
    'workload-troubleshooting': [Boxes, Activity, FileCode2],
  }
  const icons = diagramIcons[lesson.id]
  return <div className="explore-scene">
    <div className="explore-heading"><span>INTERACTIVE CONCEPT MAP</span><span>{step + 1} / {lesson.steps.length}</span></div>
    <h2>Explore the flow</h2>
    <p>Follow the highlighted component and the explanation below. Moving signals illustrate connections, not live cluster traffic. Select a component to pause and inspect it.</p>
    <div className={`explore-diagram ${playing && !reducedMotion ? 'diagram-playing' : ''}`} aria-label={`${lesson.title} concept map`}>
      {lesson.diagram.nodes.map((node, index) => {
        const Icon = icons[index]
        return <div className="explore-diagram-part" key={node}>
          <button className={`explore-node ${step === index ? 'explore-node-active' : ''}`} onClick={() => selectStep(index)} aria-pressed={step === index}>
            <span className="explore-node-icon"><Icon size={21}/></span><b>{node}</b><small>0{index + 1} · INSPECT</small>
          </button>
          {index < lesson.diagram.links.length && <div className="explore-link" aria-hidden="true"><span className="explore-link-line"><i/><i/></span><small>{lesson.diagram.links[index]}</small></div>}
        </div>
      })}
    </div>
    <div className="explore-diagram-toolbar"><span><i/> {playing && !reducedMotion ? 'WALKTHROUGH PLAYING' : 'WALKTHROUGH PAUSED'}</span><button type="button" onClick={() => setPlaying(value => !value)} disabled={Boolean(reducedMotion)}>{playing && !reducedMotion ? <CirclePause size={15}/> : <Play size={15}/>} {playing && !reducedMotion ? 'Pause walkthrough' : reducedMotion ? 'Reduced motion enabled' : 'Play walkthrough'}</button></div>
    <motion.div key={step} className="explore-detail" initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} aria-live={playing ? 'off' : 'polite'}>
      <small>HIGHLIGHTED: {lesson.diagram.nodes[step]} · STEP {step + 1}</small><h3>{lesson.steps[step].title}</h3><p>{lesson.steps[step].detail}</p>
    </motion.div>
    <div className="explore-steps" aria-label="Walkthrough steps">
      {lesson.steps.map((item, index) => <button key={item.title} className={index === step ? 'active' : ''} onClick={() => selectStep(index)} aria-pressed={index === step}><span>{String(index + 1).padStart(2, '0')}</span><b>{item.title}</b><ArrowRight size={16}/></button>)}
    </div>
    <div className="explore-actions"><button onClick={() => selectStep(0)}><RotateCcw size={15}/> Start over</button><button onClick={() => selectStep((step + 1) % lesson.steps.length)}>{step === lesson.steps.length - 1 ? 'Replay flow' : 'Next step'} <ArrowRight size={15}/></button></div>
  </div>
}
