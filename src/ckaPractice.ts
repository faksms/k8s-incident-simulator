export type PracticeStep = { title: string; instruction: string; code?: string; check: string }
export type CkaPractice = { goal: string; prerequisites: string; steps: PracticeStep[] }

export const ckaPractice: Record<string, CkaPractice> = {
  architecture: {
    goal: 'Follow how a Deployment becomes a running app on a worker node.',
    prerequisites: 'A disposable cluster with a working network and permission to create a Deployment.',
    steps: [
      { title: 'Find the control plane', instruction: 'Inspect the cluster and its system components.', code: 'kubectl cluster-info\nkubectl get nodes -o wide\nkubectl get pods -n kube-system -o wide', check: 'Identify the control-plane node, worker nodes and the system Pods available in your cluster.' },
      { title: 'Create a workload', instruction: 'Create an example Deployment in the practice namespace.', code: 'kubectl create deployment web --image=nginx:1.27 -n cka-practice\nkubectl rollout status deployment/web -n cka-practice', check: 'A successful API request comes before the Deployment becomes available.' },
      { title: 'Follow the objects', instruction: 'See which objects the Deployment creates and which node runs its Pod.', code: 'kubectl get deployment,replicaset,pods -n cka-practice -o wide\nkubectl describe pod -l app=web -n cka-practice', check: 'Find the ReplicaSet, its Pod, the node, and any events. The scheduler picks the node; kubelet starts the containers there.' },
    ],
  },
  'container-images': {
    goal: 'Build a distinct app image, publish it, and verify a Deployment update.',
    prerequisites: 'A disposable app source tree with a reviewed Dockerfile, Docker-compatible builder, registry access configured through a credential helper, and permission to update the shop/catalog-api Deployment in a disposable cluster.',
    steps: [
      { title: 'Review the build inputs', instruction: 'Check the Dockerfile, lockfile, base image, build context, .dockerignore, and that no secrets are included.', check: 'Use a separate build stage where useful, and confirm the runtime user and command match the app.' },
      { title: 'Build and publish a unique reference', instruction: 'Use a registry and release tag your disposable environment can access. Do not put registry passwords in shell history or command arguments.', code: `docker build --pull -t registry.example.com/team/catalog-api:1.4.2 .\ndocker push registry.example.com/team/catalog-api:1.4.2`, check: 'The image is available in the registry. A tag may be mutable; record the digest or enforce immutability if the workflow requires it.' },
      { title: 'Update and verify the workload', instruction: 'Only in the authorized disposable namespace, change the app container image to the exact published reference, then inspect the rollout and resulting Pods.', code: `kubectl set image deployment/catalog-api app=registry.example.com/team/catalog-api:1.4.2 -n shop\nkubectl rollout status deployment/catalog-api -n shop\nkubectl get pods -n shop -l app=catalog-api -o wide`, check: 'Confirm the new Pods use the intended image and become Ready, then test application behavior. Update the source manifest or GitOps repository too.' },
    ],
  },
  'deployment-strategies': {
    goal: 'Switch a Service between blue/green backends and practice weighted canary promotion or rollback.',
    prerequisites: 'A disposable cluster with two healthy, compatible workload versions and a configured Gateway API controller that supports HTTPRoute backend weights; blue/green Service selector practice alone does not require Gateway API.',
    steps: [
      { title: 'Inspect both versions and selectors', instruction: 'Verify separate blue and green Deployments, labels, Ready Pods, and the stable Service selector before moving traffic.', code: `kubectl get deployments,pods,service -n shop --show-labels\nkubectl describe service catalog-live -n shop`, check: 'Blue and green are distinct pools, and the stable Service currently selects the expected pool.' },
      { title: 'Apply a cautious canary weight', instruction: 'After verifying that the installed controller supports this Gateway API version and route, render and review the HTTPRoute diff before applying a small canary weight.', code: `kubectl diff -f catalog-route.yaml -n shop\nkubectl apply -f catalog-route.yaml -n shop\nkubectl get httproute catalog-route -n shop -o yaml`, check: 'Confirm route status and controller acceptance. HTTPRoute weights are relative configuration, not an exact observed request percentage.' },
      { title: 'Observe and promote or revert', instruction: 'Compare application metrics and real request behavior. Increase traffic only while signals remain healthy; otherwise restore the previous route weights and verify the stable backend.', check: 'A successful apply is not a successful release. Check route conditions, endpoints, errors, latency, and the rollback path.' },
    ],
  },
  'getting-started': {
    goal: 'Check the target cluster and practice namespace before making changes.',
    prerequisites: 'kubectl access to a disposable cluster.',
    steps: [
      { title: 'Identify the target', instruction: 'Check the active context and available contexts.', code: 'kubectl config current-context\nkubectl config get-contexts\nkubectl cluster-info', check: 'Confirm the context is your disposable practice cluster before continuing.' },
      { title: 'Check the namespace', instruction: 'See which namespace kubectl uses by default, then choose one directly.', code: 'kubectl config view --minify -o jsonpath="{..namespace}"\nkubectl get pods -n cka-practice', check: 'The -n flag selects cka-practice for that command. If no default namespace is set, kubectl uses default.' },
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
    goal: 'Tell the difference between a rejected request and an accepted Pod that is not ready yet.',
    prerequisites: 'A disposable cluster and permission to create Pods.',
    steps: [
      { title: 'Read the schema', instruction: 'Use the API documentation available through kubectl.', code: 'kubectl explain pod.spec.containers\nkubectl api-resources | grep -i pod', check: 'Find the container name and image fields. On PowerShell, use Select-String instead of grep.' },
      { title: 'Check before creating', instruction: 'Ask the API server to check the Pod request without saving or creating it.', code: 'kubectl run api-check --image=nginx:1.27 -n cka-practice --dry-run=server -o yaml', check: 'If the server-side dry run succeeds, the request passed its checks. It did not create a Pod.' },
      { title: 'Create and check', instruction: 'Create the Pod, then compare the settings you asked for with what happened.', code: 'kubectl run api-check --image=nginx:1.27 -n cka-practice\nkubectl get pod api-check -n cka-practice -o yaml\nkubectl describe pod api-check -n cka-practice', check: 'spec shows the settings you asked for. status and events show what happened after the request.' },
    ],
  },
  namespaces: {
    goal: 'See which resources belong to one namespace and which are shared by the cluster.',
    prerequisites: 'A disposable cluster with the cka-practice namespace.',
    steps: [
      { title: 'Create a namespaced object', instruction: 'Create a ConfigMap in the practice namespace.', code: 'kubectl create configmap settings --from-literal=mode=practice -n cka-practice', check: 'The ConfigMap belongs to cka-practice.' },
      { title: 'Compare scopes', instruction: 'Query the same name in two namespaces.', code: 'kubectl get configmap settings -n cka-practice\nkubectl get configmap settings -n default', check: 'The second query can return NotFound even though the first succeeds.' },
      { title: 'Find cluster-wide resources', instruction: 'Ask the API which resource types do not belong to a namespace.', code: 'kubectl api-resources --namespaced=false', check: 'Nodes and namespaces are cluster-wide resources. A namespace separates names; it does not block network traffic by itself.' },
    ],
  },
  'resource-quota': {
    goal: 'Find why a Deployment creates fewer Pods than requested.',
    prerequisites: 'An otherwise empty disposable cka-practice namespace; permission to create a ResourceQuota.',
    steps: [
      { title: 'Set a Pod budget', instruction: 'Limit this namespace to two Pods.', code: 'kubectl create quota pod-budget --hard=pods=2 -n cka-practice\nkubectl describe quota pod-budget -n cka-practice', check: 'The quota reports a hard limit of two Pods.' },
      { title: 'Ask for three copies', instruction: 'Create a Deployment that asks for three Pods, then check what happens.', code: 'kubectl create deployment web --image=nginx:1.27 --replicas=3 -n cka-practice\nkubectl get deployment,replicaset,pods -n cka-practice', check: 'The quota allows at most two Pods. The Deployment keeps asking for three, but the third Pod cannot be created.' },
      { title: 'Find why a Pod was refused', instruction: 'Check how much quota is used and read the ReplicaSet events.', code: 'kubectl describe quota pod-budget -n cka-practice\nkubectl describe replicaset -l app=web -n cka-practice', check: 'Look for an error that names the quota. The API refused to create the Pod; it is not a Pod waiting for a node.' },
    ],
  },
  kubeadm: {
    goal: 'Plan and check a new kubeadm cluster on practice machines.',
    prerequisites: 'Fresh disposable Linux machines, root access, a compatible runtime, network access and a chosen CNI. Do not run these commands on an existing cluster.',
    steps: [
      { title: 'Prepare both machines', instruction: 'Follow the current kubeadm guide. Check required software, swap, network ports, the container runtime, and matching cgroup settings.', code: 'sudo systemctl status containerd\nsudo systemctl status kubelet\nkubeadm version', check: 'Write down the runtime address, kubeadm version, and network needs. A new kubelet may restart while it waits for its settings.' },
      { title: 'Start the control plane', instruction: 'Replace the example values with your shared API address and the Pod network range required by your network plugin.', code: 'sudo kubeadm init --control-plane-endpoint <endpoint> --pod-network-cidr <pod-cidr>', check: 'Keep the join command and kubeconfig private. Follow kubeadm’s instructions for setting up kubectl.' },
      { title: 'Set up networking and add the worker', instruction: 'Install your chosen Pod network by following its guide. Then run the full join command on the prepared worker.', code: 'kubectl get nodes -o wide\nkubectl get pods -n kube-system -o wide', check: 'Check the worker and system Pods. A successful init command alone does not mean Pod networking works.' },
    ],
  },
  'static-pods': {
    goal: 'Identify a static Pod and its local source without changing a real control plane.',
    prerequisites: 'A disposable kubeadm cluster and authorized access to its control-plane host.',
    steps: [
      { title: 'Inspect the API view', instruction: 'Locate control-plane Pods and inspect a mirror Pod.', code: 'kubectl get pods -n kube-system -o wide\nkubectl describe pod <static-pod-name> -n kube-system', check: 'A mirror Pod represents a Pod managed by the kubelet on a node.' },
      { title: 'Inspect the host', instruction: 'On the control-plane host, inspect the configured static Pod path and runtime.', code: 'sudo systemctl status kubelet\nsudo ls /etc/kubernetes/manifests\nsudo crictl ps -a', check: 'Kubeadm commonly uses /etc/kubernetes/manifests, but the kubelet configuration determines the actual path.' },
      { title: 'Fix a test Pod', instruction: 'On a practice worker, use the configured staticPodPath folder to make a test Pod with an invalid image tag. Check it with crictl and kubelet logs, then fix only the test file to use a real image.', code: 'sudo crictl ps -a\nsudo journalctl -u kubelet -n 100 --no-pager\nkubectl get pods -A -o wide', check: 'Check that the test container is replaced and its mirror Pod appears. Fix the local file; deleting the mirror does not fix the Pod. Keep backups outside the watched folder. Do not edit control-plane files for this exercise.' },
    ],
  },
  'cluster-lifecycle': {
    goal: 'Plan a highly available control plane and safe node maintenance.',
    prerequisites: 'A disposable multi-node lab or a paper design; no production changes.',
    steps: [
      { title: 'Plan the API address', instruction: 'Draw two or more control-plane nodes behind one steady load-balancer address. Choose whether etcd runs on those nodes or on separate machines, and list each etcd member.', check: 'Clients and new nodes use the shared address. The load balancer and network must also work for the API to stay available.' },
      { title: 'Keep enough etcd members online', instruction: 'For three etcd members, work out how many can be offline while the others still agree. Plan backups separately; extra members are not a backup.', check: 'Two of three members must be online and agree. Only one member can be offline before etcd loses quorum (enough members to work).' },
      { title: 'Add control-plane machines', instruction: 'In a new practice lab, prepare the shared API load balancer and machines. Follow the current kubeadm guide to start the first control-plane machine, then add the others using its control-plane join steps.', code: 'kubectl get nodes -o wide\nkubectl get pods -n kube-system -o wide', check: 'Check that the load balancer can reach healthy API servers and each control-plane machine is healthy. Keep join tokens and certificate keys private. Stacked and separate etcd setups have different steps.' },
      { title: 'Check before node maintenance', instruction: 'Check nodes, app availability rules, and system Pods before changing a node.', code: 'kubectl get nodes\nkubectl get pdb -A\nkubectl get pods -n kube-system -o wide', check: 'A PodDisruptionBudget may stop a drain to protect an app. First check there is enough room for Pods, that backups exist, and that your versions can work together.' },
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
    goal: 'Save an etcd snapshot, check it, and plan how to restore it.',
    prerequisites: 'An isolated disposable etcd lab, authorized TLS credentials, etcdctl and the matching etcdutl. Restore is disruptive.',
    steps: [
      { title: 'Save a snapshot', instruction: 'Replace all endpoint and certificate placeholders with the values for your disposable cluster.', code: 'ETCDCTL_API=3 etcdctl --endpoints=<endpoint> --cacert=<ca> --cert=<cert> --key=<key> snapshot save snapshot.db', check: 'Protect the snapshot: it contains sensitive Kubernetes API data.' },
      { title: 'Check the snapshot file', instruction: 'Use the matching etcd tool to read the snapshot details.', code: 'etcdutl snapshot status snapshot.db --write-out=table', check: 'Being able to read a snapshot file is useful, but it does not prove a restore will work.' },
      { title: 'Practice restoring in a safe lab', instruction: 'Follow the official recovery steps for your cluster setup. Use a new, empty data folder and the correct member settings and revision options.', code: 'etcdutl snapshot restore snapshot.db --data-dir=<new-empty-directory> --bump-revision=<appropriate-bump> --mark-compacted', check: 'A restore starts a separate etcd cluster. Check its API data and restore app volume files separately.' },
      { title: 'Check the restored cluster', instruction: 'Follow the restore guide to start the test control plane. Select its isolated kubectl context, then check an object that existed when the snapshot was saved.', code: 'kubectl config current-context\nkubectl get nodes\nkubectl get configmap <known-snapshot-object> -n <namespace>', check: 'Compare the object and cluster health with your notes from snapshot time. Later API changes and volume files need separate recovery.' },
    ],
  },
  'cluster-extensions': {
    goal: 'Find clues about problems with containers, Pod networks, and storage.',
    prerequisites: 'A disposable cluster; host access is needed for runtime commands.',
    steps: [
      { title: 'Check the container runtime', instruction: 'On a node, check kubelet and the container runtime that it uses.', code: 'sudo systemctl status kubelet\nsudo crictl info', check: 'If crictl cannot connect, check which runtime address it uses and whether that service is running before blaming the app.' },
      { title: 'Inspect Pod networking', instruction: 'Check system Pods and the affected Pod events.', code: 'kubectl get pods -n kube-system -o wide\nkubectl describe pod <pod-name> -n cka-practice', check: 'A sandbox or CNI setup error points toward network setup, not necessarily a broken Service.' },
      { title: 'Check storage', instruction: 'List storage drivers and check the claim’s events.', code: 'kubectl get csidrivers\nkubectl get pvc -n cka-practice\nkubectl describe pvc <claim-name> -n cka-practice', check: 'A listed driver does not prove that it created this volume or mounted it for a Pod.' },
    ],
  },
  'helm-kustomize': {
    goal: 'Render, install and inspect a component using Helm and Kustomize.',
    prerequisites: 'A disposable cluster, Helm, network access to a trusted chart repository and an example Kustomize directory.',
    steps: [
      { title: 'Preview a chart', instruction: 'Choose a chart from a trusted source and read its default settings. Replace the example repository and chart names with real ones.', code: 'helm repo add training <trusted-repository-url>\nhelm repo update\nhelm show values training/<chart>\nhelm template example training/<chart> -n cka-practice', check: 'The preview shows what Helm would create; it does not install anything. Check permissions and requirements first.' },
      { title: 'Install and verify', instruction: 'Install only a reviewed chart in the disposable namespace.', code: 'helm install example training/<chart> -n cka-practice\nhelm list -n cka-practice\nhelm status example -n cka-practice\nhelm history example -n cka-practice', check: 'Check release status and the actual workload health; a Helm release revision is not a Deployment revision.' },
      { title: 'Update the release', instruction: 'Choose a safe setting from the chart guide. Replace the example key and value, then check the release and app.', code: 'helm upgrade example training/<chart> --reuse-values --set <chart-key>=<value> -n cka-practice\nhelm history example -n cka-practice\nhelm get values example -n cka-practice\nkubectl get pods -n cka-practice', check: 'A successful Helm update does not prove the app is healthy. Rolling back the release may not undo changes to data or other systems.' },
      { title: 'Preview an overlay', instruction: 'Use a prepared Kustomize directory containing kustomization.yaml. Review before applying.', code: 'kubectl kustomize <overlay-directory>\nkubectl apply -k <overlay-directory>\nkubectl get all -n cka-practice', check: 'Kustomize builds manifests; it does not create Helm-style release history. Apply only the reviewed overlay.' },
    ],
  },
  operators: {
    goal: 'Distinguish installing an operator from creating one of its custom resources.',
    prerequisites: 'A disposable cluster with cluster-scoped installation access. This example uses cert-manager; review its official installation, permissions and removal instructions first.',
    steps: [
      { title: 'Inspect types', instruction: 'Before installation, list available resource types.', code: 'kubectl get crd\nkubectl api-resources', check: 'Look for cert-manager.io Issuer and Certificate resources; they may not exist yet.' },
      { title: 'Install cert-manager', instruction: 'Follow the current official guide at https://cert-manager.io/docs/installation/ in the practice cluster. First check the permissions it needs and how to remove it safely.', code: 'kubectl get deployments -n cert-manager\nkubectl get crd | grep cert-manager.io', check: 'Check the controller, webhook, and CRDs. A CRD only adds an object type; a running controller must act on objects of that type.' },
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
      { title: 'Check node and zone labels', instruction: 'See which nodes are in each zone before you set the spread rule.', code: 'kubectl get nodes -L topology.kubernetes.io/zone,kubernetes.io/hostname', check: 'A hostname identifies a node; a zone can contain several nodes. A failure in a zone can affect all its nodes.' },
      { title: 'Add a spread constraint', instruction: 'Create a three-replica Deployment and add this fragment under spec.template.spec using kubectl edit deployment web -n cka-practice.', code: `topologySpreadConstraints:
- maxSkew: 1
  topologyKey: kubernetes.io/hostname
  whenUnsatisfiable: DoNotSchedule
  labelSelector:
    matchLabels: {app: web}`, check: 'First run kubectl create deployment web --image=nginx:1.27 --replicas=3 -n cka-practice. The constraint selector matches the Deployment’s Pod labels.' },
      { title: 'Check where the Pods run', instruction: 'Compare the nodes running each copy and read any Pod events.', code: 'kubectl get pods -l app=web -n cka-practice -o wide\nkubectl describe pod -l app=web -n cka-practice', check: 'A strict spread rule can leave a Pod Pending if there are not enough matching nodes or free resources.' },
    ],
  },
  statefulsets: {
    goal: 'Observe a StatefulSet Pod and its persistent claim after replacement.',
    prerequisites: 'A disposable cluster with a working default dynamic StorageClass. Save the following two resources as stateful.yaml.',
    steps: [
      { title: 'Create a headless Service and StatefulSet', instruction: 'Review and save the complete example. The Service helps Pods find each other; the StatefulSet gives each Pod a steady name and storage claim.', code: `apiVersion: v1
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
        requests: {storage: 1Gi}`, check: 'The headless Service helps find the Pods. volumeClaimTemplates asks for a separate storage claim for each numbered Pod.' },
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
      { title: 'Check why a Pod is waiting', instruction: 'Read the events and check whether the Pod can remove lower-priority Pods to make room.', code: 'kubectl describe pods -l app=priority-demo -n cka-practice\nkubectl get events -n cka-practice --sort-by=.lastTimestamp', check: 'Priority can change the waiting order and may let a Pod remove lower-priority Pods. It does not guarantee there is a node that can run it.' },
    ],
  },
  autoscaling: {
    goal: 'Create an HPA and inspect its resource metric.',
    prerequisites: 'A disposable cluster with metrics-server and an empty cka-practice namespace; metrics can take time to appear.',
    steps: [
      { title: 'Set CPU requests', instruction: 'Create a Deployment and set its container request.', code: 'kubectl create deployment web --image=nginx:1.27 -n cka-practice\nkubectl set resources deployment/web -n cka-practice --requests=cpu=100m\nkubectl rollout status deployment/web -n cka-practice', check: 'CPU utilization targets depend on the relevant CPU requests.' },
      { title: 'Create the HPA', instruction: 'Create an autoscaler with a 50% CPU target and bounds of one to three replicas.', code: 'kubectl autoscale deployment web --cpu=50% --min=1 --max=3 -n cka-practice\nkubectl get hpa -n cka-practice\nkubectl describe hpa web -n cka-practice', check: 'Older kubectl releases without --cpu use the now-deprecated --cpu-percent=50. Inspect target, current metric and conditions. An unknown metric is not zero usage.' },
      { title: 'Check the measurements and space', instruction: 'Check CPU and memory measurements and whether the nodes have room before you try any test load.', code: 'kubectl top pods -n cka-practice\nkubectl get pods -n cka-practice -o wide', check: 'The HPA can ask for more Pods, but it cannot add node space. New Pods may stay Pending if no node has room.' },
    ],
  },
  rollouts: {
    goal: 'Inspect a stalled Deployment rollout and roll back.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace.',
    steps: [
      { title: 'Create a healthy baseline', instruction: 'Create and verify the Deployment.', code: 'kubectl create deployment web --image=nginx:1.27 --replicas=2 -n cka-practice\nkubectl rollout status deployment/web -n cka-practice', check: 'Wait for the initial rollout to succeed.' },
      { title: 'Try a test failure', instruction: 'Set an image tag that does not exist on this practice Deployment.', code: 'kubectl set image deployment/web nginx=nginx:does-not-exist -n cka-practice\nkubectl get pods -n cka-practice\nkubectl describe pod -l app=web -n cka-practice', check: 'Check the new ReplicaSet and image download events. Kubernetes can save an update even if the new app does not start.' },
      { title: 'Undo the change', instruction: 'Check the update history, restore the earlier Pod settings, and wait for the update to finish.', code: 'kubectl rollout history deployment/web -n cka-practice\nkubectl rollout undo deployment/web -n cka-practice\nkubectl rollout status deployment/web -n cka-practice', check: 'Undo restores the earlier Pod settings. It does not undo changes made to a database outside the Deployment.' },
    ],
  },
  services: {
    goal: 'Connect a Service to matching Pods and inspect its endpoints.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace.',
    steps: [
      { title: 'Create a backend', instruction: 'Create a Deployment and expose its port.', code: 'kubectl create deployment web --image=nginx:1.27 --replicas=2 -n cka-practice\nkubectl expose deployment web --port=80 --target-port=80 -n cka-practice\nkubectl rollout status deployment/web -n cka-practice', check: 'The Service selector should match the backend Pod labels.' },
      { title: 'See which Pods the Service finds', instruction: 'Check the Service, its label rules, and the Pod addresses it found.', code: 'kubectl describe service web -n cka-practice\nkubectl get pods -l app=web -n cka-practice --show-labels\nkubectl get endpointslices -l kubernetes.io/service-name=web -n cka-practice -o yaml', check: 'Pods with matching labels that are Ready normally appear as Service endpoints.' },
      { title: 'Try a request', instruction: 'Start a temporary client Pod, wait until it is Ready, and send a request to the Service.', code: 'kubectl run client --image=busybox:1.36 -n cka-practice --restart=Never -- sleep 3600\nkubectl wait --for=condition=Ready pod/client -n cka-practice --timeout=120s\nkubectl exec client -n cka-practice -- wget -qO- http://web', check: 'If the request fails, check the client, DNS, Service labels, ready Pod addresses, and network rules.' },
    ],
  },
  dns: {
    goal: 'See how a Pod finds a Service by name using cluster DNS.',
    prerequisites: 'A disposable cluster with cluster DNS. Create the web Service from the Services practice first.',
    steps: [
      { title: 'Start a client', instruction: 'Create a temporary client Pod.', code: 'kubectl run dns-client --image=busybox:1.36 -n cka-practice --restart=Never -- sleep 3600\nkubectl get pod dns-client -n cka-practice', check: 'Wait until the client is Running before executing commands.' },
      { title: 'Look up the Service', instruction: 'Check the client’s DNS settings, then ask DNS to find the Service name.', code: 'kubectl exec dns-client -n cka-practice -- cat /etc/resolv.conf\nkubectl exec dns-client -n cka-practice -- nslookup web.cka-practice.svc.cluster.local', check: 'The search domains and cluster DNS address help decide how a name is looked up. BusyBox 1.36 nslookup does not apply search domains to names containing dots, so this uses the full name; replace cluster.local if your cluster uses another domain.' },
      { title: 'Check the DNS service', instruction: 'Check the DNS Service, the Pod addresses behind it, the CoreDNS Pods, and their logs. Names may differ in your cluster.', code: 'kubectl get service kube-dns -n kube-system\nkubectl get endpointslices -n kube-system -l kubernetes.io/service-name=kube-dns\nkubectl get pods -n kube-system -l k8s-app=kube-dns\nkubectl logs -n kube-system -l k8s-app=kube-dns --tail=50', check: 'Finding a name and reaching an app are different checks. Follow missing Pod addresses or error messages to find the cause.' },
      { title: 'Read the CoreDNS settings', instruction: 'View the CoreDNS ConfigMap without changing it. Check how it finds cluster names and forwards other lookups, using your cluster’s guide.', code: 'kubectl get configmap coredns -n kube-system -o yaml\nkubectl describe deployment coredns -n kube-system', check: 'Names and settings vary by Kubernetes version and provider. Only test changes in a separate practice cluster, with a backup and the documented restart steps.' },
    ],
  },
  traffic: {
    goal: 'Follow a request through a Service to an eligible backend.',
    prerequisites: 'A disposable cluster with the web Deployment, Service and client from the Services practice.',
    steps: [
      { title: 'Follow the traffic path', instruction: 'Compare the Service address with the addresses of the Pods it can use.', code: 'kubectl get service web -n cka-practice -o wide\nkubectl get endpointslices -l kubernetes.io/service-name=web -n cka-practice -o wide\nkubectl get pods -l app=web -n cka-practice -o wide', check: 'The Service address is not a Pod address. The endpoint addresses show which Pods can receive traffic.' },
      { title: 'Send requests', instruction: 'Request the Service from the client Pod.', code: 'kubectl exec client -n cka-practice -- wget -qO- http://web', check: 'A successful response confirms this path for this client, not every possible network path.' },
      { title: 'Check a failed request', instruction: 'Check the Service ports, Pod addresses, Pod readiness, and network setup.', code: 'kubectl describe service web -n cka-practice\nkubectl describe pod -l app=web -n cka-practice', check: 'If the Service has no ready Pod addresses, it cannot send normal traffic to the app.' },
    ],
  },
  'service-types': {
    goal: 'Compare ClusterIP, NodePort and LoadBalancer without assuming a cloud controller.',
    prerequisites: 'A disposable cluster with a web Deployment. Node access and external load balancers depend on your environment.',
    steps: [
      { title: 'Create internal access', instruction: 'Expose the Deployment with a ClusterIP Service.', code: 'kubectl expose deployment web --name=web-internal --port=80 -n cka-practice\nkubectl get service web-internal -n cka-practice', check: 'The ClusterIP is for cluster-internal access.' },
      { title: 'Create a NodePort', instruction: 'Expose the same backend separately.', code: 'kubectl expose deployment web --name=web-node --type=NodePort --port=80 -n cka-practice\nkubectl get service web-node -n cka-practice', check: 'The allocated nodePort is not the container targetPort. Reachability depends on node networking and firewall rules.' },
      { title: 'Inspect external integration', instruction: 'Create a LoadBalancer Service only in an isolated lab and inspect provisioning.', code: 'kubectl expose deployment web --name=web-lb --type=LoadBalancer --port=80 -n cka-practice\nkubectl describe service web-lb -n cka-practice', check: 'External IP may remain pending without a suitable implementation; cloud resources may incur costs.' },
      { title: 'Try the outside address', instruction: 'From a computer that can reach the practice node or load balancer, use the address and port shown by kubectl.', code: 'kubectl get service web-node web-lb -n cka-practice\ncurl http://<reachable-node-address>:<node-port>/', check: 'The network and firewall must allow the connection. Test the LoadBalancer address separately; a pending address is not ready to use.' },
    ],
  },
  'network-policy': {
    goal: 'Allow one Pod to reach another, and check that a different Pod is blocked.',
    prerequisites: 'A disposable cluster whose network plugin applies NetworkPolicy rules, an otherwise empty cka-practice namespace, and clients allowed to make outgoing requests. This exercise is separate from the diagram.',
    steps: [
      { title: 'Prepare labeled Pods', instruction: 'Start a small HTTP server and two clients. Wait for them and record the server Pod IP.', code: `kubectl run db-pod --image=busybox:1.36 --labels=role=db -n cka-practice -- sh -c 'mkdir -p /www; echo ok > /www/index.html; exec httpd -f -p 5432 -h /www'
kubectl run api-pod --image=busybox:1.36 --labels=role=api -n cka-practice -- sleep 3600
kubectl run worker-pod --image=busybox:1.36 --labels=role=worker -n cka-practice -- sleep 3600
kubectl wait --for=condition=Ready pod/db-pod pod/api-pod pod/worker-pod -n cka-practice --timeout=120s
DB_IP=$(kubectl get pod db-pod -n cka-practice -o jsonpath='{.status.podIP}')
kubectl exec api-pod -n cka-practice -- wget -qO- -T 3 http://$DB_IP:5432/
kubectl exec worker-pod -n cka-practice -- wget -qO- -T 3 http://$DB_IP:5432/`, check: 'Both clients should receive ok before the policy is applied. These variable assignments use a POSIX shell.' },
      { title: 'Apply the policy', instruction: 'Save this policy as policy.yaml and apply it in the practice namespace. It allows only the api-labeled Pod to reach the db-labeled Pod on port 5432.', code: `apiVersion: networking.k8s.io/v1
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
      { title: 'Compare the two clients', instruction: 'Wait a moment for the rule to take effect, then repeat both requests using the DB_IP from step 1.', code: `kubectl exec api-pod -n cka-practice -- wget -qO- -T 3 http://$DB_IP:5432/
kubectl exec worker-pod -n cka-practice -- wget -qO- -T 3 http://$DB_IP:5432/
kubectl describe networkpolicy allow-db -n cka-practice`, check: 'The api client should get ok; the worker request should time out or fail. If not, check propagation, labels, additive policies, plugin enforcement and the test path.' },
      { title: 'Check DNS before blocking outgoing traffic', instruction: 'Look up a Service name from the api Pod. Check existing outgoing-traffic rules before adding any limits.', code: 'kubectl exec api-pod -n cka-practice -- nslookup kubernetes.default.svc.cluster.local\nkubectl get networkpolicy -n cka-practice -o yaml', check: 'The full name avoids BusyBox 1.36 skipping search domains for dotted names; replace cluster.local if your cluster uses another domain. A Pod with outgoing traffic limited still needs to reach DNS, usually on UDP and TCP port 53. The exact DNS address depends on your cluster, so test it there.' },
    ],
  },
  gateway: {
    goal: 'Check that Gateway and Ingress rules point to the right app.',
    prerequisites: 'A disposable cluster with Gateway API CRDs and a compatible controller installed. The lesson YAML examples are separate from its diagram.',
    steps: [
      { title: 'Check the controller', instruction: 'Check which GatewayClasses are installed and whether their controller is running before making a route.', code: 'kubectl get gatewayclass\nkubectl get pods -A', check: 'A controller provides the GatewayClass name. Your cluster may not have one.' },
      { title: 'Prepare the app', instruction: 'Create the shop Deployment and Service. In the lesson’s Gateway and HTTPRoute examples, change both namespace values to cka-practice. Use a GatewayClass in your cluster and provide a valid TLS Secret.', code: 'kubectl create deployment shop --image=nginx:1.27 -n cka-practice\nkubectl expose deployment shop --port=8080 --target-port=80 -n cka-practice\nkubectl rollout status deployment/shop -n cka-practice\nkubectl get endpointslices -l kubernetes.io/service-name=shop -n cka-practice', check: 'Use shop-gw, shop.example, and Service port 8080 in the lesson example. The HTTPS listener also needs a valid shop-tls Secret.' },
      { title: 'Check the route status', instruction: 'Save both updated resources as gateway.yaml. Apply them only in the practice cluster, then check what the controller reports.', code: 'kubectl apply -f gateway.yaml -n cka-practice\nkubectl describe gateway shop-gw -n cka-practice\nkubectl describe httproute shop-route -n cka-practice', check: 'Accepted and ResolvedRefs conditions show whether the route was attached and its Service was found. Creating the resources does not prove traffic works.' },
      { title: 'Compare Ingress', instruction: 'For a separate HTTP exercise, save this as ingress.yaml. Create the web Service from the Services practice, and use an Ingress class installed in your practice cluster.', code: `apiVersion: networking.k8s.io/v1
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
              number: 80`, check: 'Apply the updated file, inspect it with kubectl describe ingress web-ingress -n cka-practice, then test the controller address with the matching Host header. An Ingress needs a controller that supports its class.' },
    ],
  },
  storage: {
    goal: 'Attach a storage claim to a Pod and see what happens to it.',
    prerequisites: 'A disposable cluster with a default dynamic StorageClass. Use the complete StatefulSet example in its practice guide.',
    steps: [
      { title: 'Inspect storage options', instruction: 'Find available StorageClasses before requesting storage.', code: 'kubectl get storageclass', check: 'Without a usable default class, explicitly select a suitable one or provide a matching static PV.' },
      { title: 'Create and mount a claim', instruction: 'Apply stateful.yaml from the StatefulSets practice, then check the claim and volume.', code: 'kubectl apply -f stateful.yaml\nkubectl get pvc -n cka-practice\nkubectl get pv', check: 'A Bound claim is linked to a matching volume. The Pod must still mount the volume successfully.' },
      { title: 'Check the stored file', instruction: 'Write and read a file as shown in the StatefulSets practice, then check the claim.', code: 'kubectl describe pvc data-database-0 -n cka-practice', check: 'Files stay available based on the storage system. Check the reclaim policy before deleting a claim or volume.' },
    ],
  },
  'volume-binding': {
    goal: 'See how a storage claim, volume, and Pod placement affect each other.',
    prerequisites: 'A disposable cluster and a suitable provisioner. Save the PVC and Pod examples from the lesson with compatible names.',
    steps: [
      { title: 'Check the storage class', instruction: 'Check when a volume can be connected and which nodes or zones it supports.', code: 'kubectl get storageclass\nkubectl describe storageclass <class-name>', check: 'WaitForFirstConsumer waits for a Pod to help choose a place for the volume.' },
      { title: 'Create the claim and Pod', instruction: 'For dynamic storage, use the complete StatefulSet example from the StatefulSets practice, or prepare a matching PVC and Pod for this storage class.', code: 'kubectl apply -f stateful.yaml\nkubectl get pvc,pods -n cka-practice', check: 'A claim may wait until a Pod needs it. The separate hostPath example in the lesson does not use a StorageClass.' },
      { title: 'Find why the volume is waiting', instruction: 'Read details for the claim, Pod, and volume.', code: 'kubectl describe pvc <claim-name> -n cka-practice\nkubectl describe pod <pod-name> -n cka-practice\nkubectl describe pv <volume-name>', check: 'The requested size, access mode, storage class, location, and driver messages can explain why the volume is waiting.' },
    ],
  },
  provisioning: {
    goal: 'See how Kubernetes creates a volume and what happens when its claim is deleted.',
    prerequisites: 'A disposable cluster with an installed CSI provisioner and storage you are allowed to create and delete.',
    steps: [
      { title: 'Check a storage class', instruction: 'Find which storage driver it uses, when it creates a volume, and what happens when a claim is deleted.', code: 'kubectl get storageclass\nkubectl describe storageclass <class-name>', check: 'A StorageClass gives instructions for making storage. It does not install the CSI driver.' },
      { title: 'Make a practice class', instruction: 'In a practice cluster, adapt this example to a CSI driver that is already installed. Save it as storage-class.yaml, check that the name is free, and review it before applying.', code: `apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: practice-storage
provisioner: <installed-csi-provisioner>
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer`, check: 'This example does not install a driver or include every setting your provider may need. Read the driver guide before creating the class.' },
      { title: 'Request storage', instruction: 'Copy the StatefulSets practice manifest and add storageClassName: practice-storage under volumeClaimTemplates.spec before applying it. Then inspect the claim and PV.', code: 'kubectl apply -f stateful.yaml\nkubectl get pvc -n cka-practice\nkubectl describe pvc data-database-0 -n cka-practice\nkubectl get pv', check: 'A compatible provisioner creates a PV when its binding conditions are met. Inspect events if the claim stays Pending.' },
      { title: 'Check before cleanup', instruction: 'Read the volume’s reclaim policy before removing the practice resources.', code: 'kubectl describe pv <volume-name>', check: 'Delete may erase the real storage. Retain means an admin must clean it up. Never test this with real data.' },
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
      { title: 'Change the value and compare', instruction: 'Update the ConfigMap. Check the value in the running container and the file mounted into it. Check the file again after a short wait.', code: 'kubectl create configmap app-config --from-literal=MODE=updated --dry-run=client -o yaml -n cka-practice | kubectl apply -f - -n cka-practice\nkubectl exec config-viewer -n cka-practice -- printenv MODE\nkubectl exec config-viewer -n cka-practice -- cat /etc/app/MODE', check: 'The environment value stays demo, but the mounted file eventually changes to updated. A subPath mount does not get these updates. Apps must read the file again to see its new value.' },
      { title: 'Read the new environment value', instruction: 'Delete this practice Pod and create it again from the saved file. Then check its environment.', code: 'kubectl delete pod config-viewer -n cka-practice\nkubectl apply -f config-pod.yaml -n cka-practice\nkubectl wait --for=condition=Ready pod/config-viewer -n cka-practice --timeout=120s\nkubectl exec config-viewer -n cka-practice -- printenv MODE', check: 'The new Pod reads updated. Secrets are separate objects. Base64 only changes how text looks; it does not hide the value.' },
      { title: 'Check a fake Secret', instruction: 'Use only a fake value. Never put real passwords in shell history; follow your organization’s approved way to manage secrets.', code: 'kubectl create secret generic demo-credentials --from-literal=password=practice-only -n cka-practice\nkubectl describe secret demo-credentials -n cka-practice', check: 'The output shows the Secret’s name and key names, not the value. A Pod can read a Secret as an environment value or a file. Base64 does not hide it, so limit access and enable encryption at rest.' },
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
    goal: 'Give a ServiceAccount permission to read Pods in one namespace, but not delete them.',
    prerequisites: 'A disposable cluster and permission to create Roles, RoleBindings, and test requests as another account.',
    steps: [
      { title: 'Create an account and Role', instruction: 'Create a ServiceAccount and a Role that allows reading Pods in this namespace.', code: 'kubectl create serviceaccount reader -n cka-practice\nkubectl create role pod-reader --verb=get,list,watch --resource=pods -n cka-practice', check: 'The Role lists what actions are allowed. By itself, it does not give those permissions to anyone.' },
      { title: 'Give the account the Role', instruction: 'Create a RoleBinding to connect the Role to the ServiceAccount.', code: 'kubectl create rolebinding reader-binding --role=pod-reader --serviceaccount=cka-practice:reader -n cka-practice\nkubectl describe rolebinding reader-binding -n cka-practice', check: 'This RoleBinding gives the account the Role’s permissions in cka-practice only.' },
      { title: 'Test what it can do', instruction: 'Check whether the ServiceAccount can list Pods and whether it can delete them.', code: 'kubectl auth can-i list pods -n cka-practice --as=system:serviceaccount:cka-practice:reader\nkubectl auth can-i delete pods -n cka-practice --as=system:serviceaccount:cka-practice:reader', check: 'Other Roles may also give permission. If the results are unexpected, check all bindings and whether you can test as this account.' },
    ],
  },
  security: {
    goal: 'Check the security settings on a Pod and the rules for its namespace.',
    prerequisites: 'A disposable cluster. The cluster may refuse the example because of its security rules; that result is useful to see.',
    steps: [
      { title: 'Check the namespace rules', instruction: 'Check the namespace labels before creating a Pod.', code: 'kubectl get namespace cka-practice --show-labels', check: 'Pod Security Admission reads namespace labels to apply security rules. PodSecurityPolicy was removed in Kubernetes 1.25.' },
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
      { title: 'Check the running process', instruction: 'If the Pod starts, check which user ID its process uses.', code: 'kubectl wait --for=condition=Ready pod/secure-pod -n cka-practice --timeout=120s\nkubectl exec secure-pod -n cka-practice -- id', check: 'The process should use user ID 10001. These settings lower risk, but you still need safe images, access rules, and network rules.' },
    ],
  },
  'cluster-troubleshooting': {
    goal: 'Use cluster messages and node checks to find why a node is not ready.',
    prerequisites: 'An isolated disposable Linux kubeadm lab with console access and permission to inspect node services. Do not stop services on a shared cluster.',
    steps: [
      { title: 'Check what the cluster reports', instruction: 'From a working kubectl connection, check the node status, reasons, and recent events.', code: 'kubectl get nodes -o wide\nkubectl describe node <node-name>\nkubectl get events -A --sort-by=.lastTimestamp', check: 'NotReady tells you the node has a problem. It does not prove kubelet caused it.' },
      { title: 'Inspect the host', instruction: 'On the affected disposable node, inspect the kubelet and runtime.', code: 'sudo systemctl status kubelet --no-pager\nsudo journalctl -u kubelet -n 100 --no-pager\nsudo systemctl status containerd --no-pager', check: 'The runtime service name may differ. Use logs and configuration to establish the cause.' },
      { title: 'Fix and check again', instruction: 'Only if the evidence shows kubelet is stopped, start it on the practice node and check the node again.', code: 'sudo systemctl start kubelet\nkubectl get nodes -w', check: 'Stop watching with Ctrl+C. Check any remaining problems; starting kubelet may not fix everything.' },
    ],
  },
  'workload-troubleshooting': {
    goal: 'Find a bad app setting, fix it, and check that the app starts.',
    prerequisites: 'A disposable cluster and an empty cka-practice namespace. This real BusyBox test is separate from the fictional app in the diagram.',
    steps: [
      { title: 'Create the test and find the problem', instruction: 'Save this example as diagnosis.yaml and apply it in cka-practice. Check the Pod and its previous logs after it restarts.', code: `apiVersion: v1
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
      { title: 'Save and check logs', instruction: 'Choose a new file name that does not contain private data, and use the real Pod and container names. Save recent logs, then check resource use if metrics are available.', code: 'kubectl logs <pod-name> -c api -n cka-practice --timestamps --tail=100 > <new-log-file>\nkubectl top pod <pod-name> -n cka-practice', check: 'Use --previous to ask for logs from the last container, if available. Do not save real credentials in a log file. The > symbol overwrites the file you choose.' },
    ],
  },
  jsonpath: {
    goal: 'Use JSONPath to show Pod names, find running Pods, and print their nodes.',
    prerequisites: 'kubectl access to a disposable cluster with Pods in the cka-practice namespace.',
    steps: [
      { title: 'List Pod names', instruction: 'Ask kubectl for the practice Pods, then use JSONPath to show only their names.', code: `kubectl get pods -n cka-practice
kubectl get pods -n cka-practice -o=jsonpath='{.items[*].metadata.name}'`, check: 'The expression reads the name field for each Pod in the result. It does not change anything.' },
      { title: 'Show only running Pods', instruction: 'Print the names of Pods whose phase is Running.', code: `kubectl get pods -n cka-practice -o=jsonpath='{range .items[?(@.status.phase=="Running")]}{.metadata.name}{"\\n"}{end}'`, check: 'The filter checks status.phase for each Pod. No output may mean none are Running, or that the query needs checking.' },
      { title: 'Show names and nodes', instruction: 'Print each Pod name next to the node it is using.', code: `kubectl get pods -n cka-practice -o=jsonpath='{range .items[*]}{.metadata.name}{"\\t"}{.spec.nodeName}{"\\n"}{end}'`, check: 'Compare with kubectl get pods -o wide. A Pending Pod may not have a node yet.' },
    ],
  },
}
