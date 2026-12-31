// position: where the correct answer is shown (0 = A), balanced across all checks.
// Passing is stored by lesson id only, so option order can change without losing progress.
export type QuizFeedback = { position: number; wrong: Record<string, string> }

export const quizFeedback: Record<string, QuizFeedback> = {
  architecture: { position: 2, wrong: {
    'etcd reads the Service record and proxies the packet': 'etcd only stores cluster data for the API server. It never sits in the path of application traffic.',
    'The API server streams the request to the container': 'The API server handles management requests. Traffic to a Service virtual IP is handled by the Service data plane on the network path.',
  } },
  pods: { position: 0, wrong: {
    'The app container name as a DNS hostname': 'Container names are not registered in DNS. Containers in one Pod reach each other over localhost.',
    'The Pod IP plus a separate Pod network namespace': 'Containers in one Pod do not get separate network namespaces; they share one network namespace and IP address.',
  } },
  deployments: { position: 2, wrong: {
    'The deleted Pod is repaired in place': 'A deleted Pod object is gone and is never repaired. A new Pod is created instead.',
    'The scheduler increases the Deployment replica count': 'The scheduler only chooses nodes for Pods. It does not change the replica count, which already asks for the missing Pod.',
  } },
  services: { position: 1, wrong: {
    'Whether the Pods use hostNetwork': 'A Service does not need hostNetwork to find Pods. It selects them by label and uses their readiness.',
    'Whether the Deployment has a public LoadBalancer address': 'Deployments do not have load balancer addresses, and external exposure does not decide which endpoints a Service has.',
  } },
  traffic: { position: 2, wrong: {
    'Restart etcd because it carries the HTTP request': 'etcd stores API objects and never carries HTTP traffic. Restarting it risks the whole cluster.',
    'Change every Pod IP in the route': 'A route refers to a Service, not Pod IPs, which change as Pods are replaced.',
  } },
  topology: { position: 0, wrong: {
    'At most one replica in each zone': 'The spread key is the hostname, so the rule compares nodes. It says nothing about how many replicas a zone holds.',
    'That every replica survives a zone-A outage': 'Three of the four nodes are in zone A, so losing that zone removes the replicas running there.',
  } },
  'resource-quota': { position: 2, wrong: {
    'All three Pods are admitted because each uses less than 2 cores': 'Quota limits the namespace total, not each Pod. Three requests of 750m need 2250m, more than the 2000m left.',
    'The Deployment controller silently lowers each request to fit': 'Controllers do not rewrite requests to satisfy quota. The API server rejects the Pod that would exceed it.',
  } },
  'resource-requests': { position: 0, wrong: {
    'The scheduler rejects the Pod because demand is above its request': 'The scheduler places the Pod using its request and does not predict runtime demand. A Pod may use more than its request.',
    'The container is OOM-killed because CPU demand exceeded the request': 'OOM kills relate to memory. CPU is compressible, so excess CPU demand is throttled rather than killed.',
  } },
  probes: { position: 2, wrong: {
    'Restart the container immediately': 'Restarting is what repeated liveness or startup failures cause. A readiness failure only stops regular Service traffic.',
    'Replace the Node because the readiness endpoint failed': 'A readiness probe checks one container. It says nothing about node health and never replaces a Node.',
  } },
  'getting-started': { position: 1, wrong: {
    'Only the local operating system version': 'The local OS does not decide which cluster receives the change. The kubectl context does.',
    'Whether every Pod has a public IP': 'Pods do not need public IPs, and this does not tell you which cluster a manifest will change.',
  } },
  namespaces: { position: 0, wrong: {
    'Yes, all cross-namespace traffic is blocked': 'By default Pods can reach Pods in other namespaces. Namespaces organize names and are not network walls.',
    'Yes, but only for Services': 'Services in other namespaces are reachable by names such as service.namespace. A namespace alone blocks nothing.',
  } },
  dns: { position: 2, wrong: {
    'Only the node name': 'The name already resolves, so checking only the node skips the Service endpoints and target port that usually cause this.',
    'The DNS name of etcd': 'Application requests do not go through etcd, so its DNS name is unrelated.',
  } },
  storage: { position: 1, wrong: {
    'A backup of all app data': 'A claim only asks for storage. Backups need a separate tool or process such as volume snapshots or application backups.',
    'A network plugin': 'Network plugins (CNI) connect Pods. A PersistentVolumeClaim is about storage.',
  } },
  configuration: { position: 0, wrong: {
    'Yes, base64 is encryption': 'Base64 is a reversible encoding with no key, so anyone who can read the data can decode it.',
    'Only when used as an environment variable': 'How a Secret is consumed does not encrypt its stored data. Environment variables can even leak through logs or debugging.',
  } },
  statefulsets: { position: 2, wrong: {
    'Automatic database backups': 'A StatefulSet manages Pods and claims. It never backs up data for you.',
    'Protection from every storage failure': 'Stable names and claims do not protect the underlying disk from failure or bad writes.',
  } },
  api: { position: 0, wrong: {
    'Yes, the API waits for every Pod': 'The API server accepts and stores the object, then controllers create Pods afterwards. It does not wait for them.',
    'Yes, unless DNS is off': 'Readiness does not depend on DNS being on. Pods can still be pending, pulling images or failing probes after the request succeeds.',
  } },
  rbac: { position: 1, wrong: {
    'Across the whole cluster': 'That needs a ClusterRoleBinding. A RoleBinding limits even a ClusterRole to its own namespace.',
    'To every Pod’s network': 'RBAC controls API actions, not Pod network traffic.',
  } },
  security: { position: 2, wrong: {
    'Yes, namespaces stop every threat': 'Namespaces alone do not restrict network traffic, privileges or node access. Add RBAC, Pod Security and NetworkPolicy.',
    'Yes, PodSecurityPolicy is in every cluster': 'PodSecurityPolicy was removed in Kubernetes 1.25. Pod Security Admission is the built-in replacement and must be configured.',
  } },
  terminology: { position: 1, wrong: {
    'Finds a Service name in DNS': 'That is the job of cluster DNS, usually CoreDNS.',
    'Hides data with base64': 'Base64 is only an encoding used in Secret data. Controllers reconcile actual state toward desired state.',
  } },
  kubeadm: { position: 2, wrong: {
    'Only a Service of type LoadBalancer': 'A LoadBalancer Service exposes an application. It does not give Pods a network; a CNI add-on does.',
    'A Secret for every Pod': 'Pods do not need their own Secret to get networking.',
  } },
  'static-pods': { position: 0, wrong: {
    'The local manifest is deleted automatically': 'Deleting through the API never removes files on the node. The kubelet still reads the manifest.',
    'The Pod becomes a Deployment': 'Kubernetes does not convert a static Pod into a controller-managed workload.',
  } },
  'cluster-lifecycle': { position: 1, wrong: {
    'It deletes all existing Pods and prevents every possible Pod from appearing': 'Cordon evicts nothing; drain evicts. DaemonSet, tolerating and nodeName Pods can still appear.',
    'It backs up etcd': 'Cordon only changes node scheduling. etcd backups are a separate snapshot operation.',
  } },
  'kubeadm-upgrade': { position: 2, wrong: {
    'Assume the node is empty and continue': 'A blocked drain means Pods are still running there. Upgrading now could disrupt the app the rule protects.',
    'Delete the whole namespace': 'That destroys the application and its data to get past a rule that exists to keep it available.',
  } },
  'etcd-recovery': { position: 1, wrong: {
    'Yes; etcd saves every app file': 'etcd stores Kubernetes API objects, not files inside volumes or external databases.',
    'Yes; checking the backup restores the file': 'Verifying a snapshot changes nothing, and the snapshot never contained application files.',
  } },
  'cluster-extensions': { position: 0, wrong: {
    CRI: 'CRI is the Container Runtime Interface, between the kubelet and the container runtime.',
    CNI: 'CNI is the Container Network Interface, used to set up Pod networking.',
  } },
  'helm-kustomize': { position: 2, wrong: {
    'kubectl delete namespace <name>': 'This deletes the namespace and everything in it. It does not render any files.',
    'helm rollback <release-name>': 'This changes a live Helm release back to an earlier revision. It does not preview Kustomize output.',
  } },
  operators: { position: 1, wrong: {
    'Yes, the CRD starts the app': 'A CRD only teaches the API server a new resource type. It has no code that starts anything.',
    'Yes, the kubelet runs every CRD': 'The kubelet runs Pods assigned to its node. It does not act on custom resource definitions.',
  } },
  'limit-range': { position: 1, wrong: {
    'Both only control network traffic': 'Neither controls traffic; NetworkPolicy does. Both concern resources in a namespace.',
    'A LimitRange adds nodes when Pods need memory': 'A LimitRange only validates or defaults values at admission. Adding nodes is a node autoscaler job.',
  } },
  'workload-controllers': { position: 0, wrong: {
    'Nodes directly': 'A CronJob does not create nodes. It creates Job objects on a schedule.',
    'A storage volume for every run': 'Storage is only used if the Pod template asks for it. Each scheduled run creates a Job.',
  } },
  scheduling: { position: 1, wrong: {
    'Yes, it chooses the node': 'A toleration permits but never attracts. Use a node selector or node affinity to steer a Pod.',
    'Yes, it saves resources there': 'Tolerations reserve nothing. Resource requests are what the scheduler accounts for.',
  } },
  'multiple-schedulers': { position: 2, wrong: {
    'The default scheduler always takes over': 'The default scheduler ignores Pods that name another scheduler, so there is no automatic fallback.',
    'The Pod chooses its own node': 'Pods do not schedule themselves. Without a scheduler or a set nodeName, no node is assigned.',
  } },
  'priority-classes': { position: 0, wrong: {
    'It removes lower-priority Pods': 'That is preemption, which preemptionPolicy: Never turns off for this Pod.',
    'It skips node checks': 'Priority never bypasses resource, taint or affinity checks.',
  } },
  autoscaling: { position: 1, wrong: {
    'It creates new nodes automatically': 'The HPA changes Pod replica counts only. Nodes are added by a separate node autoscaler.',
    'It reads CPU use from Pod labels': 'Labels hold no usage measurements. CPU metrics come from the metrics API.',
  } },
  rollouts: { position: 2, wrong: {
    'All database data': 'A Deployment rollback changes the Pod template only. Data and schema changes are not reverted.',
    'Every deleted Kubernetes object': 'rollout undo affects one Deployment’s Pod template, not other deleted objects.',
  } },
  'service-types': { position: 1, wrong: {
    'Yes, Kubernetes always provides one': 'Kubernetes has no built-in load balancer. Without a provider the external address can stay pending.',
    'Yes, even if the Service controller is missing': 'Without a controller to act on the Service, nothing creates the load balancer.',
  } },
  'network-policy': { position: 0, wrong: {
    'Only a namespace': 'A namespace holds policy objects but enforces nothing.',
    'Only a Service selector': 'NetworkPolicy selects Pods with its own selectors, and Services do not enforce it.',
  } },
  gateway: { position: 2, wrong: {
    'Yes, the API server forwards every request': 'The API server only stores the Ingress object. It does not proxy application traffic.',
    'Yes, etcd sends the traffic': 'etcd is a data store and never sends application traffic.',
  } },
  'volume-binding': { position: 1, wrong: {
    'Yes; all mounts are guaranteed to work': 'Bound only pairs the claim with a volume. Attaching, mounting or permissions can still fail.',
    'Yes; Kubernetes made a backup': 'Binding copies no data and creates no backup.',
  } },
  provisioning: { position: 0, wrong: {
    'Every claim must bind right away': 'That describes the Immediate binding mode. WaitForFirstConsumer deliberately delays.',
    'DNS is always broken': 'Volume binding does not depend on a DNS fault. The wait is intentional so placement can be considered.',
  } },
  'cluster-troubleshooting': { position: 2, wrong: {
    'Assume kubectl will still work': 'kubectl talks to the API server, so it cannot help while that server is unreachable.',
    'Delete every app namespace': 'This is destructive, would not repair the API server, and cannot even be requested through it while it is down.',
  } },
  'workload-troubleshooting': { position: 1, wrong: {
    'All events in the cluster': 'Events are listed with kubectl get events or kubectl events, not kubectl logs.',
    'CPU requests for every node': 'Requests appear in Pod specs and kubectl describe node. logs shows container output.',
  } },
  jsonpath: { position: 0, wrong: {
    'Pods on every node': 'The filter does not test the node. It keeps only items whose status.phase is Running.',
    'Pods with a matching label': 'Label matching uses a selector such as -l. This filter compares status.phase.',
  } },
  'container-images': { position: 1, wrong: {
    'Wait for the registry to change the already-running containers': 'A registry cannot change running containers. They keep the image they started with.',
    'Delete every node so it downloads the new image': 'This causes an outage and is unnecessary. Change the Pod template to roll out the new reference.',
  } },
  'deployment-strategies': { position: 0, wrong: {
    'A plain Service selector provides exact 10/90 weighted routing': 'A selector only decides which Pods are endpoints. It has no weight setting.',
    'Both strategies require deleting the stable version before testing': 'Both keep the stable version running while the new one is tested, so traffic can stay on or return to it.',
  } },
}

export function arrangeQuiz(lessonId: string, options: string[], answer: number) {
  const feedback = quizFeedback[lessonId]
  if (!feedback) return { options, answer, wrong: {} as Record<string, string> }
  const arranged = options.filter((_, index) => index !== answer)
  arranged.splice(feedback.position, 0, options[answer])
  return { options: arranged, answer: feedback.position, wrong: feedback.wrong }
}
