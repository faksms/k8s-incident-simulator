export type PracticeStep = { title: string; instruction: string; code?: string; check: string }
export type CkaPractice = { goal: string; prerequisites: string; steps: PracticeStep[] }

export const ckaPractice: Record<string, CkaPractice> = {
  architecture: {
    goal: 'Trace a Deployment from the API to a worker node.',
    prerequisites: 'A disposable cluster with a working network and permission to create a Deployment.',
    steps: [
      { title: 'Find the control plane', instruction: 'Inspect the cluster and its system components.', code: 'kubectl cluster-info\nkubectl get nodes -o wide\nkubectl get pods -n kube-system -o wide', check: 'Identify the control-plane node, worker nodes and the system Pods available in your cluster.' },
      { title: 'Create a workload', instruction: 'Create an example Deployment in the practice namespace.', code: 'kubectl create deployment web --image=nginx:1.27 -n cka-practice\nkubectl rollout status deployment/web -n cka-practice', check: 'A successful API request comes before the Deployment becomes available.' },
      { title: 'Trace the objects', instruction: 'Follow the owner chain and node assignment.', code: 'kubectl get deployment,replicaset,pods -n cka-practice -o wide\nkubectl describe pod -l app=web -n cka-practice', check: 'Find the ReplicaSet, its Pod, the assigned node and events. The scheduler chooses a node; kubelet starts containers.' },
    ],
  },
  'getting-started': {
    goal: 'Check the target cluster and practice namespace before making changes.',
    prerequisites: 'kubectl access to a disposable cluster.',
    steps: [
      { title: 'Identify the target', instruction: 'Check the active context and available contexts.', code: 'kubectl config current-context\nkubectl config get-contexts\nkubectl cluster-info', check: 'Confirm the context is your disposable practice cluster before continuing.' },
      { title: 'Check scope', instruction: 'Compare the default namespace with an explicit namespace.', code: 'kubectl config view --minify -o jsonpath="{..namespace}"\nkubectl get pods -n cka-practice', check: 'The -n flag targets cka-practice for this command; an empty configured default normally means default.' },
      { title: 'Discover the API', instruction: 'Find available resource names and fields.', code: 'kubectl api-resources --namespaced=true\nkubectl explain deployment.spec', check: 'Find Deployments in the resource list and identify the replicas and template fields.' },
    ],
  },
  terminology: {
    goal: 'Connect the names Deployment, ReplicaSet, Pod and Service to real objects.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace.',
    steps: [
      { title: 'Create an app', instruction: 'Create a Deployment and expose it inside the cluster.', code: 'kubectl create deployment web --image=nginx:1.27 -n cka-practice\nkubectl expose deployment web --port=80 -n cka-practice', check: 'The Deployment and Service are different API objects.' },
      { title: 'Follow ownership', instruction: 'Inspect the Deployment, ReplicaSet and Pods.', code: 'kubectl get deployment,replicaset,pods -n cka-practice\nkubectl describe deployment web -n cka-practice', check: 'The Deployment manages a ReplicaSet; the ReplicaSet manages Pods.' },
      { title: 'Inspect discovery', instruction: 'Compare the Service selector with the Pod labels.', code: 'kubectl describe service web -n cka-practice\nkubectl get pods -n cka-practice --show-labels\nkubectl get endpointslices -n cka-practice -l kubernetes.io/service-name=web', check: 'Matching labels identify backends; the Service is not the workload controller.' },
    ],
  },
  api: {
    goal: 'Separate an API validation failure from an accepted object becoming Ready.',
    prerequisites: 'A disposable cluster and permission to create Pods.',
    steps: [
      { title: 'Read the schema', instruction: 'Use the API documentation available through kubectl.', code: 'kubectl explain pod.spec.containers\nkubectl api-resources | grep -i pod', check: 'Find the container name and image fields. On PowerShell, use Select-String instead of grep.' },
      { title: 'Validate before creating', instruction: 'Ask the server to validate a generated Pod without persisting it.', code: 'kubectl run api-check --image=nginx:1.27 -n cka-practice --dry-run=server -o yaml', check: 'A successful server-side dry run means the request was accepted for validation; no Pod was created.' },
      { title: 'Create and observe', instruction: 'Create the Pod, then compare its spec with its status.', code: 'kubectl run api-check --image=nginx:1.27 -n cka-practice\nkubectl get pod api-check -n cka-practice -o yaml\nkubectl describe pod api-check -n cka-practice', check: 'The spec is the requested configuration; status and events show what happened afterward.' },
    ],
  },
  namespaces: {
    goal: 'Observe namespaced and cluster-scoped resources.',
    prerequisites: 'A disposable cluster with the cka-practice namespace.',
    steps: [
      { title: 'Create a namespaced object', instruction: 'Create a ConfigMap in the practice namespace.', code: 'kubectl create configmap settings --from-literal=mode=practice -n cka-practice', check: 'The ConfigMap belongs to cka-practice.' },
      { title: 'Compare scopes', instruction: 'Query the same name in two namespaces.', code: 'kubectl get configmap settings -n cka-practice\nkubectl get configmap settings -n default', check: 'The second query can return NotFound even though the first succeeds.' },
      { title: 'Find cluster-scoped types', instruction: 'Ask the API which types do not belong to a namespace.', code: 'kubectl api-resources --namespaced=false', check: 'Nodes and namespaces themselves are cluster-scoped. Namespaces alone do not block traffic.' },
    ],
  },
  'resource-quota': {
    goal: 'Find why a Deployment creates fewer Pods than requested.',
    prerequisites: 'An otherwise empty disposable cka-practice namespace; permission to create a ResourceQuota.',
    steps: [
      { title: 'Set a Pod budget', instruction: 'Limit this namespace to two Pods.', code: 'kubectl create quota pod-budget --hard=pods=2 -n cka-practice\nkubectl describe quota pod-budget -n cka-practice', check: 'The quota reports a hard limit of two Pods.' },
      { title: 'Request three replicas', instruction: 'Create and scale the example Deployment.', code: 'kubectl create deployment web --image=nginx:1.27 --replicas=3 -n cka-practice\nkubectl get deployment,replicaset,pods -n cka-practice', check: 'At most two Pods are admitted; the Deployment can remain below its desired count.' },
      { title: 'Find the rejection', instruction: 'Inspect quota use and ReplicaSet events.', code: 'kubectl describe quota pod-budget -n cka-practice\nkubectl describe replicaset -l app=web -n cka-practice', check: 'Find an admission error mentioning the quota. It is not a scheduler Pending event.' },
    ],
  },
  kubeadm: {
    goal: 'Plan and verify a kubeadm bootstrap on disposable machines.',
    prerequisites: 'Fresh disposable Linux machines, root access, a compatible runtime, network access and a chosen CNI. Do not run these commands on an existing cluster.',
    steps: [
      { title: 'Prepare both machines', instruction: 'Use the current kubeadm installation guide for packages, swap, forwarding, ports, runtime and matching cgroup drivers.', code: 'sudo systemctl status containerd\nsudo systemctl status kubelet\nkubeadm version', check: 'Record the runtime endpoint, kubeadm version and network requirements. A newly installed kubelet may restart while waiting for configuration.' },
      { title: 'Initialize the control plane', instruction: 'Replace the placeholders with your own shared endpoint and the Pod CIDR required by your chosen CNI.', code: 'sudo kubeadm init --control-plane-endpoint <endpoint> --pod-network-cidr <pod-cidr>', check: 'Keep the printed join command and kubeconfig secure. Follow the printed administrator setup instructions.' },
      { title: 'Install networking and join', instruction: 'Install the chosen CNI using its documentation, then run the complete generated join command on the prepared worker.', code: 'kubectl get nodes -o wide\nkubectl get pods -n kube-system -o wide', check: 'Verify the worker and system Pods; a successful init alone is not proof of working Pod networking.' },
    ],
  },
  'static-pods': {
    goal: 'Identify a static Pod and its local source without changing a real control plane.',
    prerequisites: 'A disposable kubeadm cluster and authorized access to its control-plane host.',
    steps: [
      { title: 'Inspect the API view', instruction: 'Locate control-plane Pods and inspect a mirror Pod.', code: 'kubectl get pods -n kube-system -o wide\nkubectl describe pod <static-pod-name> -n kube-system', check: 'A mirror Pod represents a Pod managed by the kubelet on a node.' },
      { title: 'Inspect the host', instruction: 'On the control-plane host, inspect the configured static Pod path and runtime.', code: 'sudo systemctl status kubelet\nsudo ls /etc/kubernetes/manifests\nsudo crictl ps -a', check: 'Kubeadm commonly uses /etc/kubernetes/manifests, but the kubelet configuration determines the actual path.' },
      { title: 'Repair an isolated test Pod', instruction: 'On a disposable worker, use its configured staticPodPath to create a test Pod with an intentionally invalid image tag. Inspect it with crictl and kubelet logs, then correct only that test manifest to a valid image.', code: 'sudo crictl ps -a\nsudo journalctl -u kubelet -n 100 --no-pager\nkubectl get pods -A -o wide', check: 'Confirm the replacement test container and its mirror Pod. The local manifest—not deleting the mirror—is the source to fix. Keep backups outside the watched directory and do not edit control-plane manifests for this exercise.' },
    ],
  },
  'cluster-lifecycle': {
    goal: 'Plan a highly available control plane and safe node maintenance.',
    prerequisites: 'A disposable multi-node lab or a paper design; no production changes.',
    steps: [
      { title: 'Design the API entry', instruction: 'Draw two or more control-plane nodes behind a stable, reachable load-balancer endpoint. Choose stacked or external etcd and record each member.', check: 'Clients and joining nodes use the shared endpoint; control-plane availability also depends on the load balancer and network.' },
      { title: 'Protect quorum', instruction: 'For three etcd members, calculate how many can be unavailable. Plan backups separately from high availability.', check: 'Two of three members are needed for quorum; one unavailable member is the maximum before quorum is lost.' },
      { title: 'Join additional control planes', instruction: 'In a fresh isolated lab, prepare the shared API load balancer and hosts. Follow the current kubeadm high-availability guide to initialize the first node with the shared endpoint and join additional control-plane nodes using its generated control-plane join instructions.', code: 'kubectl get nodes -o wide\nkubectl get pods -n kube-system -o wide', check: 'Confirm the load balancer can reach healthy API servers and each control-plane node is healthy. Secure generated join tokens and certificate keys; stacked and external etcd use different procedures.' },
      { title: 'Inspect maintenance safeguards', instruction: 'Review nodes, workload budgets and system components before changing a node.', code: 'kubectl get nodes\nkubectl get pdb -A\nkubectl get pods -n kube-system -o wide', check: 'A PodDisruptionBudget may block a drain. Confirm capacity, backup and current version-skew guidance first.' },
    ],
  },
  'kubeadm-upgrade': {
    goal: 'Explain and check a one-minor-version kubeadm upgrade.',
    prerequisites: 'A disposable kubeadm cluster, tested backups, node access and the current version-specific upgrade guide.',
    steps: [
      { title: 'Plan the upgrade', instruction: 'Inspect nodes and disruption budgets. On the first control-plane host, install the target kubeadm package following the current guide.', code: 'kubectl get nodes\nkubectl get pdb -A\nsudo kubeadm upgrade plan', check: 'Choose a supported next minor version and check add-ons and version skew.' },
      { title: 'Upgrade control planes', instruction: 'On the first control-plane host use apply; use the documented additional-node procedure on other control planes.', code: 'sudo kubeadm upgrade apply <target-version>\n# On each additional control-plane node, after updating kubeadm:\nsudo kubeadm upgrade node', check: 'Follow the current guide for drain, package and kubelet restart steps on each node.' },
      { title: 'Drain a worker', instruction: 'Drain one disposable worker from an authorized client. Stop here if the drain fails or blocks.', code: 'kubectl drain <worker-name> --ignore-daemonsets', check: 'A blocked drain is not a successful drain. Do not bypass a PDB or remove local data without a reviewed plan.' },
      { title: 'Upgrade and verify the worker', instruction: 'Only after the drain succeeds, update kubeadm on that worker and follow the current guide for the worker upgrade, kubelet packages and restart.', code: 'sudo kubeadm upgrade node', check: 'Check the worker, kubelet and workloads according to the guide. Uncordon only after the node is verified healthy: kubectl uncordon <worker-name>.' },
    ],
  },
  'etcd-recovery': {
    goal: 'Save, inspect and plan recovery of a point-in-time etcd snapshot.',
    prerequisites: 'An isolated disposable etcd lab, authorized TLS credentials, etcdctl and the matching etcdutl. Restore is disruptive.',
    steps: [
      { title: 'Save a snapshot', instruction: 'Replace all endpoint and certificate placeholders with the values for your disposable cluster.', code: 'ETCDCTL_API=3 etcdctl --endpoints=<endpoint> --cacert=<ca> --cert=<cert> --key=<key> snapshot save snapshot.db', check: 'Protect the snapshot: it contains sensitive Kubernetes API data.' },
      { title: 'Inspect the file', instruction: 'Check the snapshot metadata with the matching utility.', code: 'etcdutl snapshot status snapshot.db --write-out=table', check: 'A readable file is useful evidence, but is not a tested recovery.' },
      { title: 'Practice recovery in isolation', instruction: 'Use the official recovery procedure for your topology, new empty data directory, member configuration and an appropriate revision bump.', code: 'etcdutl snapshot restore snapshot.db --data-dir=<new-empty-directory> --bump-revision=<appropriate-bump> --mark-compacted', check: 'A restore is a new logical etcd cluster. Verify API state and restore application-volume data separately.' },
      { title: 'Verify the isolated recovery', instruction: 'After following the restore runbook to start the restored test control plane, explicitly select its isolated context and inspect an object that existed at snapshot time.', code: 'kubectl config current-context\nkubectl get nodes\nkubectl get configmap <known-snapshot-object> -n <namespace>', check: 'Compare the observed object and cluster health with the snapshot-time record. Later API changes and volume data require separate recovery.' },
    ],
  },
  'cluster-extensions': {
    goal: 'Collect evidence at the runtime, network and storage boundaries.',
    prerequisites: 'A disposable cluster; host access is needed for runtime commands.',
    steps: [
      { title: 'Inspect the runtime', instruction: 'On a node, check kubelet and the configured CRI runtime.', code: 'sudo systemctl status kubelet\nsudo crictl info', check: 'If crictl cannot connect, check its configured runtime endpoint and service before assuming the application is at fault.' },
      { title: 'Inspect Pod networking', instruction: 'Check system Pods and the affected Pod events.', code: 'kubectl get pods -n kube-system -o wide\nkubectl describe pod <pod-name> -n cka-practice', check: 'A sandbox or CNI setup error points toward network setup, not necessarily a broken Service.' },
      { title: 'Inspect storage integration', instruction: 'Find registered CSI drivers and claim events.', code: 'kubectl get csidrivers\nkubectl get pvc -n cka-practice\nkubectl describe pvc <claim-name> -n cka-practice', check: 'A registered driver does not prove a specific claim was provisioned or mounted.' },
    ],
  },
  'helm-kustomize': {
    goal: 'Render, install and inspect a component using Helm and Kustomize.',
    prerequisites: 'A disposable cluster, Helm, network access to a trusted chart repository and an example Kustomize directory.',
    steps: [
      { title: 'Inspect a chart', instruction: 'Use a trusted chart and review its default values before installation. Replace placeholders with a real repository and chart.', code: 'helm repo add training <trusted-repository-url>\nhelm repo update\nhelm show values training/<chart>\nhelm template example training/<chart> -n cka-practice', check: 'Rendering shows proposed resources; it does not install a release. Review permissions and prerequisites.' },
      { title: 'Install and verify', instruction: 'Install only a reviewed chart in the disposable namespace.', code: 'helm install example training/<chart> -n cka-practice\nhelm list -n cka-practice\nhelm status example -n cka-practice\nhelm history example -n cka-practice', check: 'Check release status and the actual workload health; a Helm release revision is not a Deployment revision.' },
      { title: 'Upgrade a release', instruction: 'Choose a safe, documented value for the reviewed chart. Replace the placeholder key and value, then inspect release and workload health.', code: 'helm upgrade example training/<chart> --reuse-values --set <chart-key>=<value> -n cka-practice\nhelm history example -n cka-practice\nhelm get values example -n cka-practice\nkubectl get pods -n cka-practice', check: 'A successful Helm revision does not guarantee application health. Rollback affects the release, not all external data or side effects.' },
      { title: 'Preview an overlay', instruction: 'Use a prepared Kustomize directory containing kustomization.yaml. Review before applying.', code: 'kubectl kustomize <overlay-directory>\nkubectl apply -k <overlay-directory>\nkubectl get all -n cka-practice', check: 'Kustomize builds manifests; it does not create Helm-style release history. Apply only the reviewed overlay.' },
    ],
  },
  operators: {
    goal: 'Distinguish installing an operator from creating one of its custom resources.',
    prerequisites: 'A disposable cluster with cluster-scoped installation access. This example uses cert-manager; review its official installation, permissions and removal instructions first.',
    steps: [
      { title: 'Inspect types', instruction: 'Before installation, list available resource types.', code: 'kubectl get crd\nkubectl api-resources', check: 'Look for cert-manager.io Issuer and Certificate resources; they may not exist yet.' },
      { title: 'Install cert-manager', instruction: 'Follow the current official cert-manager installation guide at https://cert-manager.io/docs/installation/ in the disposable cluster. Review CRD lifecycle and cluster-wide permissions first.', code: 'kubectl get deployments -n cert-manager\nkubectl get crd | grep cert-manager.io', check: 'Check the controller, webhook, and CRDs. A CRD existing alone does not run reconciliation.' },
      { title: 'Create a test certificate', instruction: 'Save this example as certificate.yaml and apply it in the practice namespace.', code: `apiVersion: cert-manager.io/v1
kind: Issuer
metadata:
  name: practice-issuer
spec:
  selfSigned: {}
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: practice-certificate
spec:
  secretName: practice-tls
  dnsNames: [example.test]
  issuerRef:
    name: practice-issuer
    kind: Issuer`, check: 'Run kubectl apply -f certificate.yaml -n cka-practice, then kubectl describe certificate practice-certificate -n cka-practice. The self-signed certificate is for testing, not public trust.' },
      { title: 'Check reconciliation', instruction: 'Inspect the certificate status, events and generated Secret metadata.', code: 'kubectl get issuer,certificate -n cka-practice\nkubectl describe certificate practice-certificate -n cka-practice\nkubectl get secret practice-tls -n cka-practice', check: 'API acceptance is not proof issuance succeeded. Avoid printing the private key; follow the operator documentation for cleanup.' },
    ],
  },
  pods: {
    goal: 'Create a Pod with two containers that share a volume.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace. Use the complete Pod manifest in this lesson.',
    steps: [
      { title: 'Review and create', instruction: 'Save the lesson’s Pod manifest as pod.yaml and apply it in the practice namespace.', code: 'kubectl apply -f pod.yaml -n cka-practice\nkubectl get pod app-with-agent -n cka-practice', check: 'Wait for both containers to start; image pulls and scheduling can take time.' },
      { title: 'Inspect each container', instruction: 'Read the helper container’s logs and compare the shared file.', code: 'kubectl logs app-with-agent -c log-agent -n cka-practice\nkubectl exec app-with-agent -c app -n cka-practice -- cat /var/log/app/access.log', check: 'Both containers mount the same emptyDir. They share the Pod network but have separate container filesystems.' },
      { title: 'Investigate startup', instruction: 'Inspect the Pod if a container is not running.', code: 'kubectl describe pod app-with-agent -n cka-practice', check: 'Check container state and events instead of assuming the Pod is healthy because the API accepted it.' },
    ],
  },
  probes: {
    goal: 'Diagnose the difference between startup, readiness and liveness.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace. This uses files as test signals rather than real application health endpoints.',
    steps: [
      { title: 'Create a test Pod', instruction: 'Save this manifest as probes.yaml. Each probe checks a separate file inside the container.', code: `apiVersion: v1
kind: Pod
metadata:
  name: probe-api
  labels: {app: probe-api}
spec:
  containers:
  - name: web
    image: nginx:1.27
    command: ["sh", "-c", "touch /tmp/started /tmp/ready /tmp/live; exec nginx -g 'daemon off;'"]
    startupProbe:
      exec: {command: ["sh", "-c", "test -f /tmp/started"]}
      periodSeconds: 3
    readinessProbe:
      exec: {command: ["sh", "-c", "test -f /tmp/ready"]}
      periodSeconds: 3
      failureThreshold: 2
    livenessProbe:
      exec: {command: ["sh", "-c", "test -f /tmp/live"]}
      periodSeconds: 3
      failureThreshold: 2`, check: 'Startup success enables the other checks. Liveness does not wait for readiness to pass.' },
      { title: 'Observe readiness failure', instruction: 'Apply the Pod, wait for readiness, expose it, then remove only its readiness signal.', code: 'kubectl apply -f probes.yaml -n cka-practice\nkubectl wait --for=condition=Ready pod/probe-api -n cka-practice --timeout=120s\nkubectl expose pod probe-api --name=probe-api --port=80 -n cka-practice\nkubectl exec probe-api -n cka-practice -- rm /tmp/ready\nkubectl describe pod probe-api -n cka-practice\nkubectl get endpointslices -l kubernetes.io/service-name=probe-api -n cka-practice -o yaml', check: 'After the configured threshold, readiness makes the endpoint ineligible for normal traffic; it does not itself restart the container. Check again after a few seconds.' },
      { title: 'Observe liveness recovery', instruction: 'Restore readiness, then remove the separate liveness signal and observe the restart.', code: 'kubectl exec probe-api -n cka-practice -- touch /tmp/ready\nkubectl exec probe-api -n cka-practice -- rm /tmp/live\nkubectl describe pod probe-api -n cka-practice\nkubectl get pod probe-api -n cka-practice -w', check: 'After repeated failures the container restarts and recreates its test files. Stop the watch with Ctrl+C. Thresholds and restart policy matter.' },
    ],
  },
  'resource-requests': {
    goal: 'Inspect requests, limits and a capacity-related Pending Pod.',
    prerequisites: 'A disposable cluster with metrics-server for kubectl top; metrics may be unavailable.',
    steps: [
      { title: 'Create a workload', instruction: 'Create an example Deployment and set requests and limits.', code: 'kubectl create deployment web --image=nginx:1.27 -n cka-practice\nkubectl set resources deployment/web -n cka-practice --requests=cpu=100m,memory=64Mi --limits=cpu=500m,memory=128Mi', check: 'Inspect the Deployment’s Pod template to see the configured values.' },
      { title: 'Compare usage with requests', instruction: 'Inspect the Pod and node; query metrics if available.', code: 'kubectl describe pod -l app=web -n cka-practice\nkubectl describe node <node-name>\nkubectl top pods -n cka-practice', check: 'The scheduler checks requests against allocatable resources, not current kubectl top usage.' },
      { title: 'Diagnose a non-fitting request', instruction: 'Save this Pod as too-large.yaml and adjust the request if necessary so that it exceeds every node’s allocatable CPU. Apply it only in the disposable cluster.', code: `apiVersion: v1
kind: Pod
metadata:
  name: too-large
spec:
  containers:
  - name: web
    image: nginx:1.27
    resources:
      requests: {cpu: "1000"}`, check: 'Run kubectl apply -f too-large.yaml -n cka-practice, then kubectl describe pod too-large -n cka-practice. Read FailedScheduling events; 1000 CPU is an illustrative value.' },
      { title: 'Investigate a memory limit', instruction: 'Save this bounded test as memory-test.yaml. Apply it only to a disposable cluster, then inspect its terminated state.', code: `apiVersion: v1
kind: Pod
metadata:
  name: memory-test
spec:
  restartPolicy: Never
  containers:
  - name: allocator
    image: python:3.12-alpine
    command: ["python", "-c"]
    args: ["data = bytearray(256 * 1024 * 1024); print(len(data))"]
    resources:
      requests: {memory: 32Mi}
      limits: {memory: 64Mi}`, check: 'Run kubectl apply -f memory-test.yaml -n cka-practice and kubectl describe pod memory-test -n cka-practice. OOMKilled can indicate memory-limit enforcement, but admission, runtime behavior and node pressure also matter.' },
      { title: 'Compare CPU behavior', instruction: 'Inspect the running web workload and its resource metrics if available.', code: 'kubectl describe pod -l app=web -n cka-practice\nkubectl top pod -l app=web -n cka-practice', check: 'CPU limits commonly throttle rather than kill. Usage metrics may be missing; diagnosing throttling needs runtime or cgroup metrics, not kubectl top alone.' },
    ],
  },
  'limit-range': {
    goal: 'Observe LimitRange defaulting and an admission rejection.',
    prerequisites: 'An otherwise empty disposable cka-practice namespace.',
    steps: [
      { title: 'Create the rule', instruction: 'Save this manifest as limits.yaml.', code: `apiVersion: v1
kind: LimitRange
metadata:
  name: memory-rules
  namespace: cka-practice
spec:
  limits:
  - type: Container
    min: {memory: 128Mi}
    max: {memory: 512Mi}
    defaultRequest: {memory: 128Mi}
    default: {memory: 256Mi}`, check: 'This example supplies memory defaults and constrains each container.' },
      { title: 'Apply and inspect defaults', instruction: 'Create the rule and a Pod that omits resource values.', code: 'kubectl apply -f limits.yaml\nkubectl run web --image=nginx:1.27 -n cka-practice\nkubectl get pod web -n cka-practice -o yaml', check: 'The admitted container receives the configured memory request and limit.' },
      { title: 'Test rejection', instruction: 'Create a different Pod with a memory request above the maximum. Save this manifest as rejected.yaml, then run kubectl apply -f rejected.yaml -n cka-practice.', code: `apiVersion: v1
kind: Pod
metadata:
  name: too-large
spec:
  containers:
  - name: web
    image: nginx:1.27
    resources:
      requests: {memory: 1Gi}
      limits: {memory: 1Gi}`, check: 'Read the API rejection. No Pending Pod is created for a rejected request.' },
    ],
  },
  deployments: {
    goal: 'Observe a Deployment repair its replica count.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace.',
    steps: [
      { title: 'Create replicas', instruction: 'Create a Deployment and wait for availability.', code: 'kubectl create deployment web --image=nginx:1.27 --replicas=2 -n cka-practice\nkubectl rollout status deployment/web -n cka-practice', check: 'Two available replicas require suitable nodes and a working image.' },
      { title: 'Remove one Pod', instruction: 'Record one Pod name, then delete only that Pod in the disposable namespace.', code: 'kubectl get pods -l app=web -n cka-practice\nkubectl delete pod <one-web-pod> -n cka-practice\nkubectl get pods -l app=web -n cka-practice -w', check: 'A replacement has a new identity. Stop the watch with Ctrl+C.' },
      { title: 'Trace ownership', instruction: 'Inspect the Deployment and ReplicaSet.', code: 'kubectl get deployment,replicaset,pods -n cka-practice\nkubectl describe deployment web -n cka-practice', check: 'The ReplicaSet works toward the requested replica count; a replacement is not necessarily Ready immediately.' },
    ],
  },
  topology: {
    goal: 'Inspect how topology spread affects replica placement.',
    prerequisites: 'A disposable cluster with at least two eligible worker nodes and sufficient capacity.',
    steps: [
      { title: 'Inspect node labels', instruction: 'Check node and zone labels before designing the rule.', code: 'kubectl get nodes -L topology.kubernetes.io/zone,kubernetes.io/hostname', check: 'Hostname and zone are different failure domains; multiple nodes can be in one zone.' },
      { title: 'Add a spread constraint', instruction: 'Create a three-replica Deployment and add this fragment under spec.template.spec using kubectl edit deployment web -n cka-practice.', code: `topologySpreadConstraints:
- maxSkew: 1
  topologyKey: kubernetes.io/hostname
  whenUnsatisfiable: DoNotSchedule
  labelSelector:
    matchLabels: {app: web}`, check: 'First run kubectl create deployment web --image=nginx:1.27 --replicas=3 -n cka-practice. The constraint selector matches the Deployment’s Pod labels.' },
      { title: 'Inspect placement', instruction: 'Compare replica locations and events.', code: 'kubectl get pods -l app=web -n cka-practice -o wide\nkubectl describe pod -l app=web -n cka-practice', check: 'A strict spread rule can leave a Pod Pending when eligible domains or capacity are insufficient.' },
    ],
  },
  statefulsets: {
    goal: 'Observe a StatefulSet Pod and its persistent claim after replacement.',
    prerequisites: 'A disposable cluster with a working default dynamic StorageClass. Save the following two resources as stateful.yaml.',
    steps: [
      { title: 'Create a headless Service and StatefulSet', instruction: 'Review and save the complete example.', code: `apiVersion: v1
kind: Service
metadata:
  name: database
  namespace: cka-practice
spec:
  clusterIP: None
  selector: {app: database}
  ports:
  - {name: web, port: 80}
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: database
  namespace: cka-practice
spec:
  serviceName: database
  replicas: 1
  selector:
    matchLabels: {app: database}
  template:
    metadata:
      labels: {app: database}
    spec:
      containers:
      - name: web
        image: nginx:1.27
        volumeMounts:
        - {name: data, mountPath: /data}
  volumeClaimTemplates:
  - metadata:
      name: data
    spec:
      accessModes: [ReadWriteOnce]
      resources:
        requests: {storage: 1Gi}`, check: 'The headless Service supplies discovery; volumeClaimTemplates requests a claim for each ordinal.' },
      { title: 'Apply and write data', instruction: 'Apply the example, wait for the Pod, then write a test file.', code: 'kubectl apply -f stateful.yaml\nkubectl rollout status statefulset/database -n cka-practice\nkubectl exec database-0 -n cka-practice -- sh -c "echo hello > /data/message"\nkubectl get pvc -n cka-practice', check: 'Find the claim data-database-0 and ensure it is Bound.' },
      { title: 'Replace and verify', instruction: 'Delete the Pod only in this disposable exercise. Wait for the replacement to be created and become Ready before reading the file; if either wait fails, inspect the Pod, events, and storage before continuing.', code: 'kubectl delete pod database-0 -n cka-practice\nkubectl wait --for=create pod/database-0 -n cka-practice --timeout=180s\nkubectl wait --for=condition=Ready pod/database-0 -n cka-practice --timeout=180s\nkubectl exec database-0 -n cka-practice -- cat /data/message', check: 'The replacement reuses the ordinal and claim if the storage can be mounted; this is not a backup.' },
    ],
  },
  'workload-controllers': {
    goal: 'Compare a node agent, a finite Job and scheduled Jobs.',
    prerequisites: 'A disposable cluster. Use the complete controller manifests in the interactive lesson, one at a time.',
    steps: [
      { title: 'Inspect a DaemonSet', instruction: 'Save the DaemonSet manifest as daemonset.yaml and apply it.', code: 'kubectl apply -f daemonset.yaml -n cka-practice\nkubectl get daemonset,pods -n cka-practice -o wide', check: 'Compare desired agent Pods with eligible nodes; desired does not mean Ready.' },
      { title: 'Run a Job', instruction: 'Save and apply the lesson’s Job manifest.', code: 'kubectl apply -f job.yaml -n cka-practice\nkubectl get jobs,pods -n cka-practice\nkubectl describe job report-job -n cka-practice', check: 'The Job tracks successful completions and retry limits.' },
      { title: 'Observe a CronJob', instruction: 'Save and apply the CronJob example, then inspect Jobs after a schedule.', code: 'kubectl apply -f cronjob.yaml -n cka-practice\nkubectl get cronjob,jobs -n cka-practice\nkubectl describe cronjob report-schedule -n cka-practice', check: 'The CronJob creates Jobs; Forbid prevents overlapping runs, subject to missed-schedule behavior.' },
    ],
  },
  scheduling: {
    goal: 'Explain a Pending Pod using node labels, taints and resource requests.',
    prerequisites: 'A disposable cluster. The example uses a deliberately non-matching node selector.',
    steps: [
      { title: 'Create a constrained Pod', instruction: 'Save and apply the example.', code: `apiVersion: v1
kind: Pod
metadata:
  name: placement-test
  namespace: cka-practice
spec:
  nodeSelector:
    training.example/zone: unavailable
  containers:
  - name: web
    image: nginx:1.27
    resources:
      requests: {cpu: 100m, memory: 64Mi}`, check: 'Use a selector value that does not match your practice nodes.' },
      { title: 'Read scheduler evidence', instruction: 'Inspect the Pod and node labels.', code: 'kubectl apply -f placement.yaml\nkubectl describe pod placement-test -n cka-practice\nkubectl get nodes --show-labels', check: 'FailedScheduling events identify filters that prevented placement.' },
      { title: 'Compare taints and capacity', instruction: 'Inspect an eligible node and the lesson’s affinity and toleration examples.', code: 'kubectl describe node <node-name>', check: 'A toleration permits a matching taint; it does not select or reserve the node. Requests must still fit.' },
    ],
  },
  'multiple-schedulers': {
    goal: 'Recognize why a Pod waits for a named scheduler.',
    prerequisites: 'A disposable cluster with the default scheduler; do not install a second scheduler in production for this exercise.',
    steps: [
      { title: 'Create a named Pod', instruction: 'Save this complete example as scheduler-pod.yaml and apply it only when no scheduler handles team-scheduler in your lab.', code: `apiVersion: v1
kind: Pod
metadata:
  name: checkout-pod
spec:
  schedulerName: team-scheduler
  containers:
  - name: web
    image: nginx:1.27`, check: 'Run kubectl apply -f scheduler-pod.yaml -n cka-practice and kubectl get pod checkout-pod -n cka-practice -o wide. The Pod can remain Pending because its requested scheduler name has no handler.' },
      { title: 'Inspect the reason', instruction: 'Read its scheduler name and events.', code: 'kubectl get pod checkout-pod -n cka-practice -o jsonpath="{.spec.schedulerName}"\nkubectl describe pod checkout-pod -n cka-practice', check: 'The default scheduler does not automatically take over the named Pod.' },
      { title: 'Plan scheduler profiles', instruction: 'In an isolated lab, compare this scheduler configuration fragment with the current official guide. It defines two profiles in one scheduler process; it is not a Pod manifest.', code: `apiVersion: kubescheduler.config.k8s.io/v1
kind: KubeSchedulerConfiguration
profiles:
- schedulerName: default-scheduler
- schedulerName: team-scheduler`, check: 'Both profiles use default behavior unless plugins or their configuration are changed. Plan scheduler configuration, permissions, leader election and node-pool coordination before changing a real control plane.' },
    ],
  },
  'priority-classes': {
    goal: 'Inspect how a Pod obtains a priority class.',
    prerequisites: 'A disposable cluster with cluster-scoped access. The complete lesson example creates PriorityClasses; inspect existing names first.',
    steps: [
      { title: 'Inspect existing classes', instruction: 'Check for name conflicts and a global default.', code: 'kubectl get priorityclass\nkubectl describe priorityclass', check: 'At most one PriorityClass can be the global default.' },
      { title: 'Apply an example', instruction: 'Save this manifest as priority-demo.yaml. Confirm the class name is unused, then apply it only in a disposable cluster.', code: `apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: practice-high
value: 1000
globalDefault: false
description: Practice priority
---
apiVersion: v1
kind: Pod
metadata:
  name: priority-pod
  labels: {app: priority-demo}
spec:
  priorityClassName: practice-high
  containers:
  - name: web
    image: nginx:1.27`, check: 'Run kubectl apply -f priority-demo.yaml -n cka-practice and kubectl get pod priority-pod -n cka-practice -o yaml. Each new Pod resolves its class to a numeric priority at admission.' },
      { title: 'Inspect placement evidence', instruction: 'Read events and compare the preemptionPolicy with the available capacity.', code: 'kubectl describe pods -l app=priority-demo -n cka-practice\nkubectl get events -n cka-practice --sort-by=.lastTimestamp', check: 'Priority affects queue order and possible preemption; it does not guarantee a node fits.' },
    ],
  },
  autoscaling: {
    goal: 'Create an HPA and inspect its resource metric.',
    prerequisites: 'A disposable cluster with metrics-server and an empty cka-practice namespace; metrics can take time to appear.',
    steps: [
      { title: 'Set CPU requests', instruction: 'Create a Deployment and set its container request.', code: 'kubectl create deployment web --image=nginx:1.27 -n cka-practice\nkubectl set resources deployment/web -n cka-practice --requests=cpu=100m\nkubectl rollout status deployment/web -n cka-practice', check: 'CPU utilization targets depend on the relevant CPU requests.' },
      { title: 'Create the HPA', instruction: 'Create an autoscaler with a 50% CPU target and bounds of one to three replicas.', code: 'kubectl autoscale deployment web --cpu-percent=50 --min=1 --max=3 -n cka-practice\nkubectl get hpa -n cka-practice\nkubectl describe hpa web -n cka-practice', check: 'Inspect target, current metric and conditions. An unknown metric is not zero usage.' },
      { title: 'Investigate the signal', instruction: 'Check resource metrics and available capacity before generating any controlled test load.', code: 'kubectl top pods -n cka-practice\nkubectl get pods -n cka-practice -o wide', check: 'HPA changes desired replicas, not node capacity; new Pods may remain Pending.' },
    ],
  },
  rollouts: {
    goal: 'Inspect a stalled Deployment rollout and roll back.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace.',
    steps: [
      { title: 'Create a healthy baseline', instruction: 'Create and verify the Deployment.', code: 'kubectl create deployment web --image=nginx:1.27 --replicas=2 -n cka-practice\nkubectl rollout status deployment/web -n cka-practice', check: 'Wait for the initial rollout to succeed.' },
      { title: 'Introduce a test failure', instruction: 'Set an intentionally invalid image tag in this disposable Deployment.', code: 'kubectl set image deployment/web nginx=nginx:does-not-exist -n cka-practice\nkubectl get pods -n cka-practice\nkubectl describe pod -l app=web -n cka-practice', check: 'Inspect the new ReplicaSet and image pull events. An accepted update does not guarantee availability.' },
      { title: 'Roll back and check', instruction: 'Inspect the revision history, restore the previous Pod template and wait for rollout status.', code: 'kubectl rollout history deployment/web -n cka-practice\nkubectl rollout undo deployment/web -n cka-practice\nkubectl rollout status deployment/web -n cka-practice', check: 'Rollback restores a Pod template, not external database changes.' },
    ],
  },
  services: {
    goal: 'Connect a Service to matching Pods and inspect its endpoints.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace.',
    steps: [
      { title: 'Create a backend', instruction: 'Create a Deployment and expose its port.', code: 'kubectl create deployment web --image=nginx:1.27 --replicas=2 -n cka-practice\nkubectl expose deployment web --port=80 --target-port=80 -n cka-practice\nkubectl rollout status deployment/web -n cka-practice', check: 'The Service selector should match the backend Pod labels.' },
      { title: 'Trace selection', instruction: 'Inspect the Service, labels and EndpointSlices.', code: 'kubectl describe service web -n cka-practice\nkubectl get pods -l app=web -n cka-practice --show-labels\nkubectl get endpointslices -l kubernetes.io/service-name=web -n cka-practice -o yaml', check: 'Matching Ready Pods normally appear as eligible endpoints.' },
      { title: 'Test and diagnose', instruction: 'Run a disposable client, wait for it to be Ready, then request the Service.', code: 'kubectl run client --image=busybox:1.36 -n cka-practice --restart=Never -- sleep 3600\nkubectl wait --for=condition=Ready pod/client -n cka-practice --timeout=120s\nkubectl exec client -n cka-practice -- wget -qO- http://web', check: 'If it fails, check client readiness, DNS, Service selector, endpoint readiness and network policy.' },
    ],
  },
  dns: {
    goal: 'Trace Service discovery from a Pod to CoreDNS.',
    prerequisites: 'A disposable cluster with cluster DNS. Create the web Service from the Services practice first.',
    steps: [
      { title: 'Start a client', instruction: 'Create a temporary client Pod.', code: 'kubectl run dns-client --image=busybox:1.36 -n cka-practice --restart=Never -- sleep 3600\nkubectl get pod dns-client -n cka-practice', check: 'Wait until the client is Running before executing commands.' },
      { title: 'Resolve a Service', instruction: 'Inspect the client DNS settings and look up the Service.', code: 'kubectl exec dns-client -n cka-practice -- cat /etc/resolv.conf\nkubectl exec dns-client -n cka-practice -- nslookup web.cka-practice', check: 'Search domains and the configured cluster DNS address influence resolution.' },
      { title: 'Inspect DNS infrastructure', instruction: 'Inspect the DNS Service, its EndpointSlices, CoreDNS Pods and logs; names can vary by distribution.', code: 'kubectl get service kube-dns -n kube-system\nkubectl get endpointslices -n kube-system -l kubernetes.io/service-name=kube-dns\nkubectl get pods -n kube-system -l k8s-app=kube-dns\nkubectl logs -n kube-system -l k8s-app=kube-dns --tail=50', check: 'DNS resolution is separate from application connectivity; follow missing endpoints or errors to their cause.' },
      { title: 'Read the CoreDNS configuration', instruction: 'Inspect the CoreDNS ConfigMap without changing it. Compare its Kubernetes plugin and upstream forwarding settings with the documented configuration for your distribution.', code: 'kubectl get configmap coredns -n kube-system -o yaml\nkubectl describe deployment coredns -n kube-system', check: 'Names and configuration differ between distributions. In a separate disposable lab, test changes only with a backup and the documented reload or rollout procedure.' },
    ],
  },
  traffic: {
    goal: 'Follow a request through a Service to an eligible backend.',
    prerequisites: 'A disposable cluster with the web Deployment, Service and client from the Services practice.',
    steps: [
      { title: 'Inspect the path', instruction: 'Compare the Service virtual IP with endpoint addresses.', code: 'kubectl get service web -n cka-practice -o wide\nkubectl get endpointslices -l kubernetes.io/service-name=web -n cka-practice -o wide\nkubectl get pods -l app=web -n cka-practice -o wide', check: 'The Service IP is not a Pod IP; endpoint addresses identify backends.' },
      { title: 'Send requests', instruction: 'Request the Service from the client Pod.', code: 'kubectl exec client -n cka-practice -- wget -qO- http://web', check: 'A successful response confirms this path for this client, not every possible network path.' },
      { title: 'Inspect a failure', instruction: 'Compare ports, endpoints, Pod readiness and the cluster network implementation.', code: 'kubectl describe service web -n cka-practice\nkubectl describe pod -l app=web -n cka-practice', check: 'A Service with no eligible endpoints cannot route normal traffic to the intended backend.' },
    ],
  },
  'service-types': {
    goal: 'Compare ClusterIP, NodePort and LoadBalancer without assuming a cloud controller.',
    prerequisites: 'A disposable cluster with a web Deployment. Node access and external load balancers depend on your environment.',
    steps: [
      { title: 'Create internal access', instruction: 'Expose the Deployment with a ClusterIP Service.', code: 'kubectl expose deployment web --name=web-internal --port=80 -n cka-practice\nkubectl get service web-internal -n cka-practice', check: 'The ClusterIP is for cluster-internal access.' },
      { title: 'Create a NodePort', instruction: 'Expose the same backend separately.', code: 'kubectl expose deployment web --name=web-node --type=NodePort --port=80 -n cka-practice\nkubectl get service web-node -n cka-practice', check: 'The allocated nodePort is not the container targetPort. Reachability depends on node networking and firewall rules.' },
      { title: 'Inspect external integration', instruction: 'Create a LoadBalancer Service only in an isolated lab and inspect provisioning.', code: 'kubectl expose deployment web --name=web-lb --type=LoadBalancer --port=80 -n cka-practice\nkubectl describe service web-lb -n cka-practice', check: 'External IP may remain pending without a suitable implementation; cloud resources may incur costs.' },
      { title: 'Test reachable entry points', instruction: 'From a client that can reach the lab node or external address, use the actual NodePort or LoadBalancer address shown by kubectl.', code: 'kubectl get service web-node web-lb -n cka-practice\ncurl http://<reachable-node-address>:<node-port>/', check: 'Network paths and firewall rules must permit the connection. For LoadBalancer, test its assigned address separately; never assume a pending address is reachable.' },
    ],
  },
  'network-policy': {
    goal: 'Restrict ingress to selected Pods and test allowed and denied clients.',
    prerequisites: 'A disposable cluster whose CNI enforces NetworkPolicy, an otherwise empty cka-practice namespace, and unrestricted client egress. This exercise is separate from the diagram.',
    steps: [
      { title: 'Prepare labeled Pods', instruction: 'Start a small HTTP server and two clients. Wait for them and record the server Pod IP.', code: `kubectl run db-pod --image=busybox:1.36 --labels=role=db -n cka-practice -- sh -c 'mkdir -p /www; echo ok > /www/index.html; exec httpd -f -p 5432 -h /www'
kubectl run api-pod --image=busybox:1.36 --labels=role=api -n cka-practice -- sleep 3600
kubectl run worker-pod --image=busybox:1.36 --labels=role=worker -n cka-practice -- sleep 3600
kubectl wait --for=condition=Ready pod/db-pod pod/api-pod pod/worker-pod -n cka-practice --timeout=120s
DB_IP=$(kubectl get pod db-pod -n cka-practice -o jsonpath='{.status.podIP}')
kubectl exec api-pod -n cka-practice -- wget -qO- -T 3 http://$DB_IP:5432/
kubectl exec worker-pod -n cka-practice -- wget -qO- -T 3 http://$DB_IP:5432/`, check: 'Both clients should receive ok before the policy is applied. These variable assignments use a POSIX shell.' },
      { title: 'Apply the policy', instruction: 'Save this policy as policy.yaml and apply it in the practice namespace.', code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-db
spec:
  podSelector:
    matchLabels: {role: db}
  policyTypes: [Ingress]
  ingress:
  - from:
    - podSelector:
        matchLabels: {role: api}
    ports:
    - {protocol: TCP, port: 5432}`, check: 'Run kubectl apply -f policy.yaml -n cka-practice. The policy selects destination Pods; the port is the destination port.' },
      { title: 'Compare clients', instruction: 'After policy propagation, repeat both requests using the DB_IP from step 1.', code: `kubectl exec api-pod -n cka-practice -- wget -qO- -T 3 http://$DB_IP:5432/
kubectl exec worker-pod -n cka-practice -- wget -qO- -T 3 http://$DB_IP:5432/
kubectl describe networkpolicy allow-db -n cka-practice`, check: 'The api client should get ok; the worker request should time out or fail. If not, check propagation, labels, additive policies, plugin enforcement and the test path.' },
      { title: 'Check DNS before limiting egress', instruction: 'Resolve a Service name from the api client, then inspect any existing egress policies before adding restrictions.', code: 'kubectl exec api-pod -n cka-practice -- nslookup kubernetes.default\nkubectl get networkpolicy -n cka-practice -o yaml', check: 'An egress-isolated Pod needs suitable DNS access, typically UDP and TCP port 53. DNS destinations and policy behavior depend on CoreDNS, NodeLocal DNS and the network implementation; test your actual cluster.' },
    ],
  },
  gateway: {
    goal: 'Inspect Gateway API route attachment and backend references.',
    prerequisites: 'A disposable cluster with Gateway API CRDs and a compatible controller installed. The lesson YAML examples are separate from its diagram.',
    steps: [
      { title: 'Check the controller', instruction: 'Inspect installed GatewayClasses and controller readiness before deploying a route.', code: 'kubectl get gatewayclass\nkubectl get pods -A', check: 'A GatewayClass name is provided by its controller; do not assume one exists.' },
      { title: 'Prepare the backend', instruction: 'Create the shop backend and Service. Adapt the separate lesson Gateway and HTTPRoute YAML: change both metadata.namespace values from shop to cka-practice, use your installed class, and provide a valid TLS Secret.', code: 'kubectl create deployment shop --image=nginx:1.27 -n cka-practice\nkubectl expose deployment shop --port=8080 --target-port=80 -n cka-practice\nkubectl rollout status deployment/shop -n cka-practice\nkubectl get endpointslices -l kubernetes.io/service-name=shop -n cka-practice', check: 'Choose shop-gw, shop.example and Service port 8080 in the lesson example. The HTTPS listener also needs a valid shop-tls Secret.' },
      { title: 'Inspect status', instruction: 'Save both adapted resources as gateway.yaml. Apply them only in the disposable cluster, then inspect controller conditions.', code: 'kubectl apply -f gateway.yaml -n cka-practice\nkubectl describe gateway shop-gw -n cka-practice\nkubectl describe httproute shop-route -n cka-practice', check: 'Accepted and ResolvedRefs conditions help diagnose attachment and backend issues; successful creation is not proof traffic works.' },
      { title: 'Compare Ingress', instruction: 'For a separate HTTP exercise, save this as ingress.yaml. Create the web Service from the Services practice, and replace the class with one installed in your disposable lab.', code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web-ingress
  namespace: cka-practice
spec:
  ingressClassName: <installed-ingress-class>
  rules:
  - host: web.example.test
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web
            port:
              number: 80`, check: 'Apply the adapted manifest, inspect it with kubectl describe ingress web-ingress -n cka-practice, and test using the controller address and matching Host header. An Ingress requires its own compatible controller.' },
    ],
  },
  storage: {
    goal: 'Mount a persistent claim and inspect its lifecycle.',
    prerequisites: 'A disposable cluster with a default dynamic StorageClass. Use the complete StatefulSet example in its practice guide.',
    steps: [
      { title: 'Inspect storage options', instruction: 'Find available StorageClasses before requesting storage.', code: 'kubectl get storageclass', check: 'Without a usable default class, explicitly select a suitable one or provide a matching static PV.' },
      { title: 'Create and mount a claim', instruction: 'Apply stateful.yaml from the StatefulSets practice, then inspect the claim and PV.', code: 'kubectl apply -f stateful.yaml\nkubectl get pvc -n cka-practice\nkubectl get pv', check: 'A Bound claim identifies a matching volume; the Pod also needs a successful mount.' },
      { title: 'Inspect behavior', instruction: 'Write and read a file as in the StatefulSets practice and inspect the claim.', code: 'kubectl describe pvc data-database-0 -n cka-practice', check: 'Persistence depends on the underlying storage. Check reclaim policy before deleting any claim or PV.' },
    ],
  },
  'volume-binding': {
    goal: 'Inspect the relationship between a claim, volume and placement.',
    prerequisites: 'A disposable cluster and a suitable provisioner. Save the PVC and Pod examples from the lesson with compatible names.',
    steps: [
      { title: 'Inspect the class', instruction: 'Check the binding mode and topology of the selected StorageClass.', code: 'kubectl get storageclass\nkubectl describe storageclass <class-name>', check: 'WaitForFirstConsumer delays binding or provisioning until a consuming Pod can be scheduled.' },
      { title: 'Create the claim and consumer', instruction: 'For dynamic provisioning, use the complete StatefulSet and claim template from the StatefulSets practice, or prepare a compatible PVC and consuming Pod for the selected class.', code: 'kubectl apply -f stateful.yaml\nkubectl get pvc,pods -n cka-practice', check: 'Inspect both objects: a waiting claim can be expected before an eligible consumer exists. The lesson’s separate static hostPath PV example does not use a StorageClass.' },
      { title: 'Diagnose binding', instruction: 'Describe the claim, Pod and provisioned PV.', code: 'kubectl describe pvc <claim-name> -n cka-practice\nkubectl describe pod <pod-name> -n cka-practice\nkubectl describe pv <volume-name>', check: 'Capacity, access mode, class, volume topology and provisioner events can all affect binding.' },
    ],
  },
  provisioning: {
    goal: 'Inspect dynamic provisioning and reclaim behavior.',
    prerequisites: 'A disposable cluster with an installed CSI provisioner and storage you are allowed to create and delete.',
    steps: [
      { title: 'Inspect a class', instruction: 'Find the provisioner, binding mode and reclaim policy.', code: 'kubectl get storageclass\nkubectl describe storageclass <class-name>', check: 'A StorageClass describes provisioning; it does not install its CSI driver.' },
      { title: 'Define a practice class', instruction: 'On a disposable cluster, adapt this example to the installed CSI driver and its required parameters. Save it as storage-class.yaml, check that the name is unused, and apply it only after review.', code: `apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: practice-storage
provisioner: <installed-csi-provisioner>
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer`, check: 'This example does not install a driver or set every provider-specific parameter. Check the driver documentation before creating the class.' },
      { title: 'Request storage', instruction: 'Copy the StatefulSets practice manifest and add storageClassName: practice-storage under volumeClaimTemplates.spec before applying it. Then inspect the claim and PV.', code: 'kubectl apply -f stateful.yaml\nkubectl get pvc -n cka-practice\nkubectl describe pvc data-database-0 -n cka-practice\nkubectl get pv', check: 'A compatible provisioner creates a PV when its binding conditions are met. Inspect events if the claim stays Pending.' },
      { title: 'Plan cleanup', instruction: 'Inspect the bound PV’s reclaim policy before removing the practice resources.', code: 'kubectl describe pv <volume-name>', check: 'Delete may remove backing storage; Retain requires deliberate administrator cleanup. Never test this with real data.' },
    ],
  },
  configuration: {
    goal: 'Compare injected environment variables with mounted configuration.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace. Do not use real credentials in commands or manifests.',
    steps: [
      { title: 'Create a ConfigMap', instruction: 'Create a sample value and inspect it.', code: 'kubectl create configmap app-config --from-literal=MODE=demo --save-config -n cka-practice\nkubectl get configmap app-config -n cka-practice -o yaml', check: 'ConfigMaps are not for confidential values.' },
      { title: 'Use it two ways', instruction: 'Save this Pod as config-pod.yaml, then apply it and wait until it is Ready.', code: `apiVersion: v1
kind: Pod
metadata:
  name: config-viewer
spec:
  containers:
  - name: viewer
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    env:
    - name: MODE
      valueFrom:
        configMapKeyRef: {name: app-config, key: MODE}
    volumeMounts:
    - {name: settings, mountPath: /etc/app, readOnly: true}
  volumes:
  - name: settings
    configMap: {name: app-config}`, check: 'Run kubectl apply -f config-pod.yaml -n cka-practice, then kubectl wait --for=condition=Ready pod/config-viewer -n cka-practice --timeout=120s.' },
      { title: 'Update and compare', instruction: 'Change the ConfigMap, then compare the running container environment and projected file. Check the file again after a delay.', code: 'kubectl create configmap app-config --from-literal=MODE=updated --dry-run=client -o yaml -n cka-practice | kubectl apply -f - -n cka-practice\nkubectl exec config-viewer -n cka-practice -- printenv MODE\nkubectl exec config-viewer -n cka-practice -- cat /etc/app/MODE', check: 'The environment remains demo; the mounted file eventually becomes updated. A subPath mount does not receive projected updates, and applications must reread changed files.' },
      { title: 'Read the new environment', instruction: 'Delete this disposable Pod and recreate it from the saved manifest, then inspect its environment.', code: 'kubectl delete pod config-viewer -n cka-practice\nkubectl apply -f config-pod.yaml -n cka-practice\nkubectl wait --for=condition=Ready pod/config-viewer -n cka-practice --timeout=120s\nkubectl exec config-viewer -n cka-practice -- printenv MODE', check: 'The replacement reads updated. Secrets are separate resources; base64 is not encryption.' },
      { title: 'Inspect a dummy Secret reference', instruction: 'Create only a fake value. In a real environment, avoid putting credentials in shell history and follow approved secret-management procedures.', code: 'kubectl create secret generic demo-credentials --from-literal=password=practice-only -n cka-practice\nkubectl describe secret demo-credentials -n cka-practice', check: 'The output shows metadata and key names rather than the value. A Pod can use secretKeyRef or mount a Secret; base64 is not encryption, and RBAC and encryption at rest matter.' },
      { title: 'Consume the dummy Secret', instruction: 'Save this example as secret-pod.yaml and apply it in the practice namespace. It checks for the dummy value without printing it.', code: `apiVersion: v1
kind: Pod
metadata:
  name: secret-viewer
spec:
  containers:
  - name: viewer
    image: busybox:1.36
    command: ["sh", "-c"]
    args:
    - |
      if [ -n "$PASSWORD" ] && [ -f /etc/credentials/password ]; then
        echo "Secret references are present"
      fi
      sleep 3600
    env:
    - name: PASSWORD
      valueFrom:
        secretKeyRef: {name: demo-credentials, key: password}
    volumeMounts:
    - {name: credentials, mountPath: /etc/credentials, readOnly: true}
  volumes:
  - name: credentials
    secret: {secretName: demo-credentials}`, check: 'Run kubectl apply -f secret-pod.yaml -n cka-practice, then kubectl logs secret-viewer -n cka-practice after it starts. Delete only the disposable example when finished.' },
    ],
  },
  rbac: {
    goal: 'Grant a ServiceAccount read-only access to Pods in one namespace.',
    prerequisites: 'A disposable cluster and credentials allowed to create Roles and RoleBindings and test impersonation.',
    steps: [
      { title: 'Create an identity and role', instruction: 'Create a ServiceAccount and a namespace-scoped Role.', code: 'kubectl create serviceaccount reader -n cka-practice\nkubectl create role pod-reader --verb=get,list,watch --resource=pods -n cka-practice', check: 'A Role defines permissions; by itself it does not grant them to an identity.' },
      { title: 'Bind the identity', instruction: 'Create a RoleBinding to that ServiceAccount.', code: 'kubectl create rolebinding reader-binding --role=pod-reader --serviceaccount=cka-practice:reader -n cka-practice\nkubectl describe rolebinding reader-binding -n cka-practice', check: 'The RoleBinding grants the Role within cka-practice.' },
      { title: 'Test access', instruction: 'Check a permitted and a non-granted verb as the ServiceAccount.', code: 'kubectl auth can-i list pods -n cka-practice --as=system:serviceaccount:cka-practice:reader\nkubectl auth can-i delete pods -n cka-practice --as=system:serviceaccount:cka-practice:reader', check: 'Other bindings can also grant access; if results differ, inspect all relevant bindings and impersonation permissions.' },
    ],
  },
  security: {
    goal: 'Inspect a Pod security context and namespace policy.',
    prerequisites: 'A disposable cluster. A security policy or admission controller may reject the example; that is useful evidence.',
    steps: [
      { title: 'Inspect namespace policy', instruction: 'Check namespace labels before applying a Pod.', code: 'kubectl get namespace cka-practice --show-labels', check: 'Pod Security Admission uses namespace labels. PodSecurityPolicy was removed in Kubernetes 1.25.' },
      { title: 'Try a restricted workload', instruction: 'Save this Pod as secure-pod.yaml and apply it in the disposable namespace.', code: `apiVersion: v1
kind: Pod
metadata:
  name: secure-pod
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile: {type: RuntimeDefault}
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop: [ALL]`, check: 'Run kubectl apply -f secure-pod.yaml -n cka-practice and kubectl describe pod secure-pod -n cka-practice. Admission, runtime support and image requirements can affect the outcome.' },
      { title: 'Verify the process', instruction: 'If it starts, inspect its effective identity.', code: 'kubectl wait --for=condition=Ready pod/secure-pod -n cka-practice --timeout=120s\nkubectl exec secure-pod -n cka-practice -- id', check: 'The process should use UID 10001. A security context reduces risk but does not replace image, RBAC or network controls.' },
    ],
  },
  'cluster-troubleshooting': {
    goal: 'Follow node symptoms from the API to the node service.',
    prerequisites: 'An isolated disposable Linux kubeadm lab with console access and permission to inspect node services. Do not stop services on a shared cluster.',
    steps: [
      { title: 'Identify the symptom', instruction: 'Inspect node status, conditions and events from a working control-plane client.', code: 'kubectl get nodes -o wide\nkubectl describe node <node-name>\nkubectl get events -A --sort-by=.lastTimestamp', check: 'NotReady is a symptom, not proof that kubelet is the cause.' },
      { title: 'Inspect the host', instruction: 'On the affected disposable node, inspect the kubelet and runtime.', code: 'sudo systemctl status kubelet --no-pager\nsudo journalctl -u kubelet -n 100 --no-pager\nsudo systemctl status containerd --no-pager', check: 'The runtime service name may differ. Use logs and configuration to establish the cause.' },
      { title: 'Repair and verify', instruction: 'If evidence confirms that kubelet is stopped, start it on that lab node and recheck from the client.', code: 'sudo systemctl start kubelet\nkubectl get nodes -w', check: 'Stop the watch with Ctrl+C. Investigate remaining conditions instead of assuming every node issue is fixed.' },
    ],
  },
  'workload-troubleshooting': {
    goal: 'Trace an application failure to configuration and verify the repair.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace. This real BusyBox test is separate from the fictional app in the diagram.',
    steps: [
      { title: 'Create and investigate', instruction: 'Save this example as diagnosis.yaml, apply it in cka-practice, then inspect the Pod and its previous logs after a restart.', code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: api-settings
data:
  WORKERS: "0"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 1
  selector:
    matchLabels: {app: api}
  template:
    metadata:
      labels: {app: api}
    spec:
      containers:
      - name: api
        image: busybox:1.36
        env:
        - name: WORKERS
          valueFrom:
            configMapKeyRef: {name: api-settings, key: WORKERS}
        command: ["sh", "-c", "if [ \\"$WORKERS\\" = 0 ]; then echo 'WORKERS must be at least 1'; exit 1; fi; echo \\"WORKERS=$WORKERS\\"; sleep 3600"]`, check: 'Run kubectl apply -f diagnosis.yaml -n cka-practice, kubectl get pods -n cka-practice and kubectl logs <pod-name> -n cka-practice --previous. Previous logs exist only after a restart.' },
      { title: 'Inspect and correct configuration', instruction: 'Compare the ConfigMap value with the log. Edit api-settings in this disposable namespace and change WORKERS to "1".', code: 'kubectl get configmap api-settings -n cka-practice -o yaml\nkubectl edit configmap api-settings -n cka-practice', check: 'Changing a ConfigMap does not update environment variables inside existing containers.' },
      { title: 'Replace and verify', instruction: 'Restart the test Deployment so its new container reads the updated environment, then check its output.', code: 'kubectl rollout restart deployment/api -n cka-practice\nkubectl rollout status deployment/api -n cka-practice\nkubectl logs deployment/api -c api -n cka-practice', check: 'The test container prints WORKERS=1. A completed rollout alone does not prove a real application works.' },
      { title: 'Select and save logs', instruction: 'Choose a new, non-sensitive output file and the actual Pod and container names. Capture recent logs, then inspect resource metrics if the metrics API is installed.', code: 'kubectl logs <pod-name> -c api -n cka-practice --timestamps --tail=100 > <new-log-file>\nkubectl top pod <pod-name> -n cka-practice', check: 'Use --previous for an earlier container instance when available. Do not copy real credentials into log files; redirected output can overwrite the chosen file.' },
    ],
  },
  jsonpath: {
    goal: 'Use JSONPath to list resource fields and find Running Pods.',
    prerequisites: 'kubectl access to a disposable cluster with Pods in the cka-practice namespace.',
    steps: [
      { title: 'List Pod names', instruction: 'Query the practice Pods and compare the selected names with ordinary kubectl output.', code: `kubectl get pods -n cka-practice
kubectl get pods -n cka-practice -o=jsonpath='{.items[*].metadata.name}'`, check: 'The field path selects each Pod name from the returned items; no resources are changed.' },
      { title: 'Filter by phase', instruction: 'Print only names whose Pod phase is Running.', code: `kubectl get pods -n cka-practice -o=jsonpath='{range .items[?(@.status.phase=="Running")]}{.metadata.name}{"\\n"}{end}'`, check: 'The predicate filters list items using status.phase. An empty result can mean there are no matches or the query target is not what you expected.' },
      { title: 'Format useful columns', instruction: 'Print each Pod name alongside the node it is assigned to.', code: `kubectl get pods -n cka-practice -o=jsonpath='{range .items[*]}{.metadata.name}{"\\t"}{.spec.nodeName}{"\\n"}{end}'`, check: 'Compare the output with kubectl get pods -o wide. Pending Pods may not have a nodeName.' },
    ],
  },
}
