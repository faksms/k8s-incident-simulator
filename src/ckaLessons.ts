import type { ExtendedLesson } from './ExtendedLessons'

export const ckaLessons: ExtendedLesson[] = [
  {
    id: 'kubeadm', title: 'Bootstrap a cluster with kubeadm',
    body: 'Learn how to prepare the machines, start the control plane, and add worker nodes with kubeadm.',
    takeaway: 'Starting the control plane is not enough. The cluster also needs working networking and healthy nodes.',
    keywords: 'kubeadm install init join runtime cni prerequisites cluster setup',
    diagram: { nodes: ['Prepare hosts', 'Control plane', 'Worker + CNI'], links: ['initialize', 'join & network'] },
    steps: [
      { title: 'Prepare the machines', detail: 'Check the official guide for machine, network, and software needs. Use supported versions of kubeadm and the container runtime.' },
      { title: 'Start the control plane', detail: 'The control plane manages the cluster. Run kubeadm init on its machine. kubeadm prints steps for setting up kubectl and joining workers.' },
      { title: 'Add workers and check', detail: 'Install a compatible network add-on, then join each worker using its generated command. Check that nodes and system Pods become Ready.' },
    ],
    material: {
      title: 'From machines to a cluster', objective: 'Learn the main setup steps before trying them on practice machines.',
      concepts: [
        { term: 'Machine needs', detail: 'Each machine needs a working container runtime, supported Kubernetes tools, and a working network. Check the current kubeadm guide for system settings and open ports.' },
        { term: 'Control plane', detail: 'The control plane manages the cluster. kubeadm sets it up, but you still need to choose and install a Pod network.' },
        { term: 'Pod network', detail: 'Install a network add-on that works with your cluster. Some system Pods may stay Pending until the network is ready.' },
        { term: 'Credentials', detail: 'Join tokens and kubeconfig files allow access to the cluster. Keep them private and follow the current guide for using and replacing them.' },
        { term: 'Joining a worker', detail: 'Run kubeadm’s join command on a prepared worker. The token and certificate hash help the worker find and trust the control plane.' },
        { term: 'Shared API address', detail: 'If you plan to add control-plane machines, set up one shared API address first. Use an address and Pod network range that fit your machines and network add-on.' },
      ],
      exampleLabel: 'BOOTSTRAP WORKFLOW: COMMANDS AND CHECKS', example: `# Run only on prepared, disposable machines; follow the current kubeadm guide.
# On the control-plane machine, after choosing the correct endpoint and network:
sudo kubeadm init <your-cluster-options>
# Securely configure kubectl using the instructions printed by kubeadm.
# Install your chosen, compatible Pod network following its own instructions.
# On a prepared worker, use the complete, current join command from kubeadm.
sudo kubeadm join <control-plane-endpoint> --token <token> --discovery-token-ca-cert-hash sha256:<hash>
# On an authorized machine, inspect the result:
kubectl get nodes -o wide
kubectl get pods -n kube-system
kubectl cluster-info`,
      question: 'After kubeadm initializes a cluster, what else is needed for Pod networking?', options: ['A compatible Pod network add-on', 'Only a Service of type LoadBalancer', 'A Secret for every Pod'], answer: 0,
      explanation: 'A compatible Pod network must be installed and configured. kubeadm does not automatically provide every network add-on.',
      source: 'https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/',
    },
  },
  {
    id: 'static-pods', title: 'Static Pods & the kubelet',
    body: 'See how the kubelet runs a Pod from a file on the machine and reports it to the API.',
    takeaway: 'The file on the machine controls a static Pod. Its mirror in the API is only a record you can view.',
    keywords: 'static pod mirror kubelet manifests control plane api server crictl journalctl',
    diagram: { nodes: ['Local manifest', 'Kubelet', 'Mirror Pod'], links: ['run', 'report'] },
    steps: [
      { title: 'Find the file', detail: 'The kubelet watches a folder on its machine for static Pod files. The file is the source of the Pod settings.' },
      { title: 'Start the Pod', detail: 'The kubelet asks the container runtime to run the Pod. It does this directly, without a Deployment or other controller.' },
      { title: 'Check the API mirror', detail: 'When the API is available, the kubelet can show a mirror Pod there. Deleting the mirror does not delete the file or stop the static Pod.' },
    ],
    material: {
      title: 'Investigate a static control-plane Pod',
      objective: 'Tell the local Pod file apart from the copy shown by the API.',
      concepts: [
        { term: 'The local file', detail: 'The kubelet reads static Pod files from a folder called staticPodPath. kubeadm often uses /etc/kubernetes/manifests for control-plane Pods.' },
        { term: 'The mirror Pod', detail: 'The API mirror lets you view the static Pod with kubectl. Deleting the mirror does not delete the local file. The kubelet may create the mirror again.' },
        { term: 'When the API is down', detail: 'kubectl needs the API to work. If it is down, use approved access to check the kubelet, its logs, the Pod file, and the container runtime. A missing mirror does not prove the Pod has stopped.' },
        { term: 'Change carefully', detail: 'Editing a static Pod file can restart an important part of the cluster. Follow a tested guide. Do not leave backup files in the watched folder; the kubelet may read them as Pod files.' },
      ],
      exampleLabel: 'HOST-LEVEL CLUES',
      example: `# Use authorized access on the affected node.
sudo systemctl status kubelet
sudo journalctl -u kubelet --no-pager -n 100
# The runtime endpoint and manifest directory depend on the cluster setup.
sudo crictl ps -a
sudo crictl logs <container-id>
sudo ls /etc/kubernetes/manifests`,
      question: 'What happens if you delete only the API mirror of a running static Pod?',
      options: ['The local manifest remains and the kubelet can recreate the mirror', 'The local manifest is deleted automatically', 'The Pod becomes a Deployment'],
      answer: 0,
      explanation: 'The kubelet manages the static Pod from the local manifest. The mirror is an API representation.',
      source: 'https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/',
    },
  },
  {
    id: 'cluster-lifecycle', title: 'Cluster upgrades & availability',
    body: 'Plan upgrades and node maintenance. Prepare a recovery plan, too: more control-plane machines do not replace backups.',
    takeaway: 'Follow the supported upgrade steps, keep enough etcd members online, and test your recovery plan.',
    keywords: 'upgrade kubeadm drain cordon high availability etcd backup restore quorum version skew',
    diagram: { nodes: ['Plan & backup', 'Maintain nodes', 'Verify health'], links: ['upgrade', 'check'] },
    steps: [
      { title: 'Plan and back up', detail: 'Check which versions can work together and follow the upgrade guide. Make and test an etcd backup before you begin.' },
      { title: 'Maintain nodes', detail: 'Upgrade control-plane and worker machines in the order shown in the guide. Before maintenance, cordon for ordinary scheduler placement and drain eligible Pods. DaemonSet or other Pods tolerating the unschedulable taint may still appear, and direct spec.nodeName assignments bypass scheduling.' },
      { title: 'Check cluster health', detail: 'After each step, check the nodes, control plane, apps, and network. Let a node run new Pods only after it is ready.' },
    ],
    material: {
      title: 'Upgrade and recovery safeguards', objective: 'Explain the checks required for planned cluster changes.',
      concepts: [
        { term: 'Version rules', detail: 'Kubernetes only supports certain version combinations for kubeadm, the API server, and kubelet. Check the current guide and do not skip minor versions.' },
        { term: 'Node maintenance', detail: 'Cordon marks a node unschedulable for ordinary scheduler placement; it does not move current Pods. DaemonSet Pods and other Pods that tolerate the unschedulable taint may still be scheduled there, and spec.nodeName bypasses the scheduler. Drain is separate and tries to evict eligible Pods; a PodDisruptionBudget can block or delay those evictions.' },
        { term: 'Control-plane availability', detail: 'Several control-plane machines and a load balancer can help keep the API working. Etcd also needs most of its members online. This still does not replace a backup.' },
        { term: 'Recovery', detail: 'Store etcd backups safely. Test the steps to restore them for your cluster before you need them.' },
      ],
      exampleLabel: 'INSPECT BEFORE MAINTENANCE', example: 'kubectl get nodes\nkubectl get pdb -A\nkubectl get pods -n kube-system',
      question: 'What does cordoning a node do?', options: ['It marks the node unschedulable for ordinary scheduler placement; existing Pods stay, with DaemonSet/toleration and direct nodeName exceptions', 'It deletes all existing Pods and prevents every possible Pod from appearing', 'It backs up etcd'], answer: 0,
      explanation: 'Cordon marks the node unschedulable for ordinary scheduling; it does not evict existing Pods. DaemonSet or other tolerating Pods may still schedule there, and direct nodeName assignment bypasses the scheduler. Drain is a separate eviction operation.',
      source: 'https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/',
    },
  },
  {
    id: 'kubeadm-upgrade', title: 'Upgrade a kubeadm cluster',
    body: 'Learn the safe order for upgrading a kubeadm cluster and why an app may block node maintenance.',
    takeaway: 'Back up first. Upgrade the control plane before workers, then check each machine before using it again.',
    keywords: 'kubeadm upgrade apply node plan version skew drain cordon uncordon pdb kubelet cni',
    diagram: { nodes: ['Plan', 'Control plane', 'Worker'], links: ['upgrade', 'drain & verify'] },
    steps: [
      { title: 'Plan', detail: 'Choose a supported target version. Check add-ons, backups, and app rules that limit Pod disruption.' },
      { title: 'Upgrade the control plane', detail: 'Follow the guide for your version. Upgrade the first control-plane machine, then upgrade any others one at a time.' },
      { title: 'Upgrade workers', detail: 'Move eligible Pods off each worker, upgrade kubeadm and kubelet, then check the machine before allowing new Pods on it.' },
    ],
    material: {
      title: 'A practical upgrade checklist',
      objective: 'Learn the order of a kubeadm upgrade and how to maintain a worker safely.',
      concepts: [
        { term: 'Before you start', detail: 'Read the release notes and version rules. Test an etcd backup and back up app data separately. Upgrade one minor version at a time.' },
        { term: 'First control-plane machine', detail: 'Install the target kubeadm version. Run kubeadm upgrade plan, then kubeadm upgrade apply with the chosen version. Follow the guide for your version.' },
        { term: 'Other machines', detail: 'Use kubeadm upgrade node on the other control-plane and worker machines. Upgrade kubelet and kubectl as the guide says, then restart kubelet.' },
        { term: 'Drain safely', detail: 'kubectl drain marks the node unschedulable for ordinary scheduler placement, then attempts graceful eviction of eligible Pods. It respects PodDisruptionBudgets, which can block or delay eviction. With DaemonSet Pods, --ignore-daemonsets lets drain proceed but leaves those Pods on the node. Other Pods tolerating the unschedulable taint may still schedule, and direct spec.nodeName assignments bypass the scheduler. Handle local data carefully.' },
        { term: 'Finish and check', detail: 'Check that the node and its apps are healthy before allowing new Pods on it. Check DNS, system Pods, and your network add-on. A successful command alone does not prove the cluster is healthy.' },
      ],
      exampleLabel: 'UPGRADE CHECKPOINTS',
      example: `# Check the current guide; these commands run on different machines.
# Inspect the target cluster and backups first.
kubectl config current-context
kubectl get nodes
kubectl get pdb -A
# On the first control-plane node, after installing the target kubeadm:
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply <target-version>
# On additional control-plane and worker nodes, after updating kubeadm:
sudo kubeadm upgrade node
# Follow the current guide for the correct order, CNI and package steps.
# Before a kubelet minor upgrade, drain that node using its actual name:
kubectl drain <node-name> --ignore-daemonsets
# Upgrade kubelet and kubectl using your OS package manager, then restart kubelet.
sudo systemctl daemon-reload
sudo systemctl restart kubelet
# After the documented node upgrade and health checks:
kubectl get nodes
kubectl uncordon <node-name>`,
      question: 'An app rule stops a worker drain. What should you do?',
      options: ['Check the app and the rule before continuing', 'Assume the node is empty and continue', 'Delete the whole namespace'],
      answer: 0,
      explanation: 'The drain has not moved the Pods. Check the app’s availability and its PodDisruptionBudget before you try again.',
      source: 'https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/',
    },
  },
  {
    id: 'etcd-recovery', title: 'Etcd backup & recovery',
    body: 'Save an etcd backup, then learn what happens when you restore it.',
    takeaway: 'An etcd backup saves Kubernetes settings from one moment. It does not save files on your app’s volumes.',
    keywords: 'etcd snapshot save status restore etcdctl etcdutl backup disaster recovery revision volume data',
    diagram: { nodes: ['Cluster state', 'Snapshot', 'Restore'], links: ['save', 'recover'] },
    steps: [
      { title: 'Save a backup', detail: 'Use an approved etcd client and the correct certificates. Keep the backup private because it contains cluster data.' },
      { title: 'Check the backup', detail: 'Use etcdutl snapshot status to read the backup details. Practice restoring it with the tools and steps for your etcd version.' },
      { title: 'Restore the backup', detail: 'Restoring makes a new etcd data folder from the saved copy. Follow the recovery guide for your cluster.' },
    ],
    material: {
      title: 'Back up and restore cluster data',
      objective: 'Learn what an etcd backup contains and how to check and restore it.',
      concepts: [
        { term: 'What is saved', detail: 'Etcd saves Kubernetes API data, including Secrets. Keep the backup private and encrypted.' },
        { term: 'Check the backup', detail: 'etcdctl saves a backup from a running etcd server. etcdutl snapshot status checks the saved file. A readable file is not proof that you can restore it.' },
        { term: 'Restore safely', detail: 'Restoring makes a new data folder and a new etcd cluster. You may need to update member names, addresses, certificates, and Pod settings. Follow a tested guide. Never restore over a live data folder.' },
        { term: 'Old data after restore', detail: 'The restored backup may be older than data that apps have seen. Follow the current etcd guide on raising the revision and marking old data as compacted so clients refresh their view.' },
        { term: 'App files are separate', detail: 'Etcd does not save files from app volumes or outside databases. Back those up separately, too.' },
      ],
      exampleLabel: 'SAVE AND INSPECT A SNAPSHOT',
      example: `# Illustrative only: get the correct endpoint and certificate paths from your cluster.
# Run in an authorized environment and protect the resulting file.
ETCDCTL_API=3 etcdctl --endpoints=<https-endpoint> \\
  --cacert=<ca-file> --cert=<client-cert> --key=<client-key> \\
  snapshot save snapshot.db
etcdutl snapshot status snapshot.db --write-out=table
# Restore is disruptive. First isolate the old cluster and follow a tested runbook.
# Use a new empty directory and a revision bump appropriate for your cluster.
etcdutl snapshot restore snapshot.db --data-dir=<new-empty-directory> \\
  --bump-revision=<appropriate-bump> --mark-compacted
# Reconfigure and start the restored cluster according to your topology.
# Multi-member restores need correct membership, peer URLs and a shared snapshot.`,
      question: 'An app saved a file after the etcd backup. Will restoring etcd bring that file back?',
      options: ['No; back up app files separately', 'Yes; etcd saves every app file', 'Yes; checking the backup restores the file'],
      answer: 0,
      explanation: 'Etcd saves Kubernetes settings, not files from app volumes or outside databases.',
      source: 'https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/',
    },
  },
  {
    id: 'cluster-extensions', title: 'Container, network & storage interfaces',
    body: 'Learn how Kubernetes works with container, network, and storage tools.',
    takeaway: 'CRI connects to container runtimes, CNI sets up Pod networks, and CSI connects storage.',
    keywords: 'cri cni csi runtime containerd network plugin storage driver interfaces',
    diagram: { nodes: ['CRI runtime', 'CNI network', 'CSI storage'], links: ['network setup', 'volume integration'] },
    steps: [
      { title: 'Run containers', detail: 'The kubelet uses CRI, the Container Runtime Interface, to ask a runtime to start and stop containers.' },
      { title: 'Connect Pods', detail: 'When a Pod starts, the runtime uses CNI, the Container Network Interface, to set up its network.' },
      { title: 'Use storage', detail: 'Kubernetes uses CSI, the Container Storage Interface, to connect to storage systems and mount volumes.' },
    ],
    material: {
      title: 'Three ways Kubernetes connects to other tools', objective: 'Learn which tool to check when containers, networks, or storage fail.',
      concepts: [
        { term: 'CRI: containers', detail: 'CRI lets the kubelet talk to the container runtime. The runtime starts and manages containers.' },
        { term: 'CNI: networks', detail: 'CNI tools connect Pods to the network. NetworkPolicy only works if your network tool enforces it.' },
        { term: 'CSI: storage', detail: 'CSI lets Kubernetes use storage drivers. The storage system and driver decide which features are available.' },
      ],
      exampleLabel: 'INSPECT COMPONENTS', example: 'kubectl get nodes -o wide\nkubectl get pods -n kube-system\nkubectl get csidrivers',
      question: 'Which interface lets Kubernetes use storage drivers?', options: ['CSI', 'CRI', 'CNI'], answer: 0,
      explanation: 'CSI connects Kubernetes to storage. CRI is for containers, and CNI is for Pod networks.',
      source: 'https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/',
    },
  },
  {
    id: 'helm-kustomize', title: 'Helm & Kustomize',
    body: 'See how Helm and Kustomize prepare Kubernetes files before you install an app.',
    takeaway: 'Preview the files first. Check what will change and how you can undo it.',
    keywords: 'helm chart release values upgrade rollback kustomize overlay kubectl kustomize',
    diagram: { nodes: ['Source', 'Render', 'Apply & inspect'], links: ['configure', 'verify'] },
    steps: [
      { title: 'Choose a tool', detail: 'A Helm chart is a package of templates and settings. Kustomize changes existing YAML files using a base and overlays.' },
      { title: 'Preview the files', detail: 'Check the settings and preview the final files before you apply them. Look closely at access rules and objects that affect the whole cluster.' },
      { title: 'Install and check', detail: 'Install with Helm or apply the Kustomize output. Check that the app is healthy. Helm tracks releases; Deployments track their own updates.' },
    ],
    material: {
      title: 'Install and update apps safely', objective: 'Learn how Helm and Kustomize differ, and preview changes before applying them.',
      concepts: [
        { term: 'Helm', detail: 'A chart is a package of templates and default settings. A release is one installed copy of that chart. Values change its settings.' },
        { term: 'Kustomize', detail: 'Kustomize starts with a base set of YAML files and adds overlays, which are changes for a specific setup. Use kubectl kustomize to preview them.' },
        { term: 'Before you apply', detail: 'Read the final files and check who will manage the app. Protect private values. Undoing a release may not restore data outside Kubernetes.' },
      ],
      exampleLabel: 'INSPECT RELEASES AND MANIFESTS', example: 'helm list -A\nhelm history <release-name> -n <namespace>\nkubectl kustomize <directory>',
      question: 'Which command shows the final Kustomize files without applying them?', options: ['kubectl kustomize <directory>', 'kubectl delete namespace <name>', 'helm rollback <release-name>'], answer: 0,
      explanation: 'kubectl kustomize prints the final files. It does not change the cluster.',
      source: 'https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/',
    },
  },
  {
    id: 'operators', title: 'Custom resources & operators',
    body: 'Learn how to add a new Kubernetes object type and how an operator manages it.',
    takeaway: 'A CRD adds a new object type. An operator must run to act on objects of that type.',
    keywords: 'crd custom resource operator controller reconciliation extension api',
    diagram: { nodes: ['CRD', 'Custom resource', 'Operator'], links: ['adds type', 'reconciles'] },
    steps: [
      { title: 'Add an object type', detail: 'A CustomResourceDefinition (CRD) tells Kubernetes about a new kind of object and its fields.' },
      { title: 'Create an object', detail: 'A custom resource is one object of that new kind. Kubernetes may save it even if no operator is running.' },
      { title: 'Let the operator act', detail: 'An operator watches these objects and does the requested work. If nothing happens, check the operator’s status and logs.' },
    ],
    material: {
      title: 'Add new Kubernetes objects', objective: 'Learn what a CRD adds and what an operator does.',
      concepts: [
        { term: 'CRD', detail: 'A CRD adds a new kind of object to the Kubernetes API and lists its fields.' },
        { term: 'Custom resource', detail: 'A custom resource is one object of the new kind. Kubernetes saving it does not mean the work is finished.' },
        { term: 'Operator', detail: 'An operator is a controller that does work for an application. Check its setup and permissions before you install it.' },
      ],
      exampleLabel: 'INSPECT EXTENSIONS', example: 'kubectl get crd\nkubectl api-resources\nkubectl get deployments -A',
      question: 'Does a CRD do the work requested by a custom resource?', options: ['No, an operator or controller must act on it', 'Yes, the CRD starts the app', 'Yes, the kubelet runs every CRD'], answer: 0,
      explanation: 'A CRD only adds the object type. An operator or controller must do the requested work.',
      source: 'https://kubernetes.io/docs/concepts/extend-kubernetes/operator/',
    },
  },
  {
    id: 'limit-range', title: 'LimitRange & Pod admission',
    body: 'Set memory rules for a namespace and see when Kubernetes adds defaults or rejects a Pod.',
    takeaway: 'A LimitRange sets rules for one Pod or container. A ResourceQuota limits the namespace total.',
    keywords: 'limitrange admission default defaultRequest min max memory container resourcequota',
    diagram: { nodes: ['Pod request', 'LimitRange', 'Admit or reject'], links: ['default values', 'validate'] },
    steps: [
      { title: 'Set the rules', detail: 'A LimitRange can set the smallest and largest allowed values. It can also set default CPU or memory values.' },
      { title: 'Create a Pod', detail: 'If a Pod leaves out a value, Kubernetes can add the default before checking the Pod.' },
      { title: 'Read the result', detail: 'Kubernetes may reject a Pod that breaks the rules. Read the error and check the LimitRange.' },
    ],
    material: {
      title: 'Default and validate resources',
      objective: 'Learn the difference between rules for one Pod and limits for the whole namespace.',
      concepts: [
        { term: 'Defaults', detail: 'A LimitRange can fill in missing CPU or memory requests and limits. It affects new Pods, not Pods that already exist.' },
        { term: 'Smallest and largest values', detail: 'A LimitRange can set allowed sizes for a Pod or container. A request must not be larger than its limit. Other rules may also apply.' },
        { term: 'Namespace total', detail: 'A ResourceQuota limits the total resources or objects in a namespace. A LimitRange sets rules for each Pod or container.' },
      ],
      exampleLabel: 'INSPECT ADMISSION RULES',
      example: `kubectl get limitrange -n shop
kubectl describe limitrange memory-rules -n shop
kubectl get resourcequota -n shop
# If a Pod was rejected, inspect the API error from the create request.`,
      question: 'How is a LimitRange different from a ResourceQuota?',
      options: ['A LimitRange sets rules for a Pod; a ResourceQuota limits the namespace total', 'Both only control network traffic', 'A LimitRange adds nodes when Pods need memory'],
      answer: 0,
      explanation: 'A LimitRange sets rules for individual Pods or containers. A ResourceQuota limits the total for a namespace.',
      source: 'https://kubernetes.io/docs/concepts/policy/limit-range/',
    },
  },
  {
    id: 'workload-controllers', title: 'DaemonSets, Jobs & CronJobs',
    body: 'Compare three ways to run Pods: on each node, for a task, or on a schedule.',
    takeaway: 'A DaemonSet runs Pods on nodes. A Job runs a task. A CronJob starts Jobs on a schedule.',
    keywords: 'daemonset job cronjob batch completion parallelism backofflimit schedule forbid node',
    diagram: { nodes: ['DaemonSet', 'Job', 'CronJob'], links: ['per node', 'scheduled tasks'] },
    steps: [
      { title: 'Run on each node', detail: 'A DaemonSet keeps a Pod on every node that matches its rules. Teams often use it for node tools.' },
      { title: 'Finish a task', detail: 'A Job starts Pods and tracks when the task succeeds. It can retry failed attempts, up to its limit.' },
      { title: 'Run at set times', detail: 'A CronJob starts Jobs on a schedule. Its settings control whether Jobs can overlap and what happens if a run is missed.' },
    ],
    material: {
      title: 'Pick the right way to run work',
      objective: 'Learn which controller to use for node tools, one-time tasks, and scheduled tasks.',
      concepts: [
        { term: 'DaemonSet', detail: 'A DaemonSet keeps a Pod on every node that matches its rules. Node labels and taints can affect which nodes match. A new Pod still needs to start successfully.' },
        { term: 'Job', detail: 'A Job runs work until enough Pods succeed. completions sets how many must succeed. parallelism sets how many can run at once. backoffLimit sets how many failures to retry.' },
        { term: 'CronJob', detail: 'A CronJob starts Jobs, not Pods directly. concurrencyPolicy controls whether Jobs can overlap. With Forbid, it skips a new run while the last Job is still running.' },
        { term: 'Check the result', detail: 'Look at the controller, its Jobs or Pods, events, and logs. A created or scheduled Job may still fail.' },
      ],
      exampleLabel: 'INSPECT CONTROLLERS',
      example: `kubectl get daemonsets -A
kubectl get jobs,cronjobs -n shop
kubectl describe job <job-name> -n shop
kubectl get pods -n shop
kubectl logs <job-pod-name> -n shop`,
      question: 'What does a CronJob start at each scheduled time?',
      options: ['A Job, which can start Pods to do the task', 'Nodes directly', 'A storage volume for every run'],
      answer: 0,
      explanation: 'A CronJob starts a Job. The Job starts Pods to do the work.',
      source: 'https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/',
    },
  },
  {
    id: 'scheduling', title: 'Scheduling, affinity & taints',
    body: 'See how a Pod’s needs and node rules affect where it can run.',
    takeaway: 'A toleration lets a Pod use a node with a matching taint, but does not choose that node.',
    keywords: 'scheduler nodeSelector node affinity taints tolerations admission pod placement pending',
    diagram: { nodes: ['Pod requirements', 'Filter nodes', 'Schedule'], links: ['constraints', 'bind'] },
    steps: [
      { title: 'Set Pod needs', detail: 'A Pod can ask for CPU and memory. It can also use node labels to limit where it can run.' },
      { title: 'Check the nodes', detail: 'The scheduler checks space, node health, and taints. A toleration allows a Pod past a matching taint, but does not send it to that node.' },
      { title: 'Place the Pod', detail: 'The scheduler picks a node that meets the rules. If no node fits, check the Pod events and node health.' },
    ],
    material: {
      title: 'Why is a Pod waiting?', objective: 'Use events to learn why Kubernetes cannot place a Pod on a node.',
      concepts: [
        { term: 'Resource requests', detail: 'The scheduler checks the Pod’s CPU and memory requests against what each node has free. A request is not the same as the CPU or memory the app is using right now.' },
        { term: 'Node rules', detail: 'nodeSelector and required node affinity say which nodes a Pod may use. Preferred affinity is a hint, not a rule.' },
        { term: 'Taints and tolerations', detail: 'A taint tells some Pods to stay away from a node. A matching toleration lets a Pod use it, but other rules still apply.' },
        { term: 'Admission checks', detail: 'Kubernetes may reject or change a Pod before it is saved. A rejected Pod is different from a saved Pod that is still waiting for a node.' },
      ],
      exampleLabel: 'INSPECT SCHEDULING', example: 'kubectl get pods -A -o wide\nkubectl describe pod <pod-name> -n <namespace>\nkubectl describe node <node-name>',
      question: 'Does a toleration send a Pod to a node with that taint?', options: ['No; it only allows the Pod to use that node if other rules fit', 'Yes, it chooses the node', 'Yes, it saves resources there'], answer: 0,
      explanation: 'A toleration removes one reason a Pod cannot use a node. The scheduler still checks all other rules.',
      source: 'https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/',
    },
  },
  {
    id: 'multiple-schedulers', title: 'Multiple schedulers',
    body: 'Learn why a cluster might use more than one scheduler and what happens if a Pod names one that is not running.',
    takeaway: 'A Pod waits if no running scheduler is watching the name it requested.',
    keywords: 'multiple schedulers schedulerName default-scheduler custom scheduler profile pending scheduling',
    diagram: { nodes: ['Pod', 'Named scheduler', 'Node'], links: ['select by name', 'bind if suitable'] },
    steps: [
      { title: 'Set the scheduler name', detail: 'A Pod can name a scheduler in spec.schedulerName. If it does not, Kubernetes uses default-scheduler.' },
      { title: 'Check that it is running', detail: 'A scheduler must watch that exact name. The default scheduler does not take over if another name is missing.' },
      { title: 'Find a suitable node', detail: 'The named scheduler still needs a node that fits the Pod and permission to place it there.' },
    ],
    material: {
      title: 'Use a named scheduler', objective: 'Learn why a Pod may wait for a scheduler that is not running.',
      concepts: [
        { term: 'Why use another scheduler?', detail: 'A team may need a different way to choose nodes. First check whether normal rules, such as resource requests and node labels, can do the job.' },
        { term: 'Use the default first', detail: 'If a Pod has no schedulerName, Kubernetes uses default-scheduler. It still needs to be healthy and find a node that fits.' },
        { term: 'Name the scheduler', detail: 'Set spec.schedulerName to the name watched by the other scheduler. For a Deployment, set it in spec.template.spec.' },
        { term: 'If the name is not watched', detail: 'The Pod can stay Pending. Check its schedulerName, the scheduler, its permissions, and the Pod events.' },
        { term: 'Profiles and separate schedulers', detail: 'One kube-scheduler process can use different profiles. Separate scheduler processes need careful setup so they do not make conflicting choices. Follow the current Kubernetes guide.' },
      ],
      exampleLabel: 'POD USING ANOTHER SCHEDULER',
      example: `apiVersion: v1
kind: Pod
metadata:
  name: checkout-pod
spec:
  schedulerName: team-scheduler
  containers:
  - name: web
    image: nginx:1.27`,
      commandsLabel: 'INSPECT THE POD AND SCHEDULERS',
      commands: `kubectl get pod checkout-pod -o jsonpath='{.spec.schedulerName}{"\\n"}'
kubectl describe pod checkout-pod
kubectl get pods -n kube-system
kubectl get events --sort-by=.lastTimestamp`,
      question: 'A Pod asks for team-scheduler, but it is not running. What happens?',
      options: ['The Pod can stay Pending until that scheduler is available', 'The default scheduler always takes over', 'The Pod chooses its own node'],
      answer: 0,
      explanation: 'A scheduler must watch the name in spec.schedulerName. The default one does not take over automatically.',
      source: 'https://kubernetes.io/docs/tasks/extend-kubernetes/configure-multiple-schedulers/',
    },
  },
  {
    id: 'priority-classes', title: 'Priority classes & preemption',
    body: 'See how priority changes the order Pods are considered and when a Pod can make room by removing lower-priority Pods.',
    takeaway: 'Higher priority can move a Pod up the queue. It does not guarantee that the Pod will run.',
    keywords: 'priorityclass priorityClassName globalDefault preemption preempt pdb scheduling queue terminationGracePeriodSeconds',
    diagram: { nodes: ['PriorityClass', 'Pending queue', 'Node decision'], links: ['assign priority', 'schedule or preempt'] },
    steps: [
      { title: 'Set a priority', detail: 'A PriorityClass gives a name and number to a priority. A Pod can use the class by name.' },
      { title: 'Order waiting Pods', detail: 'The scheduler usually checks higher-priority waiting Pods first. It still needs to find a node that fits.' },
      { title: 'Make room if allowed', detail: 'A high-priority Pod may remove lower-priority Pods if that makes a node fit. The removed Pods get time to stop safely.' },
    ],
    material: {
      title: 'How Pod priority works', objective: 'Learn how priority affects the queue and when Kubernetes may remove Pods.',
      concepts: [
        { term: 'PriorityClass and numbers', detail: 'A PriorityClass is available across the cluster. A larger number means higher priority. Kubernetes keeps the very largest numbers for system Pods.' },
        { term: 'Use a PriorityClass', detail: 'Set priorityClassName in a Pod or Deployment template. Kubernetes rejects a Pod if the named class does not exist. Removing a class does not change Pods that are already running.' },
        { term: 'Default priority', detail: 'Only one PriorityClass can be the global default. New Pods without a class use that default, or priority 0 if no default exists.' },
        { term: 'Queue order', detail: 'Higher-priority waiting Pods are usually checked first. A lower-priority Pod may still run first if the higher-priority Pod cannot fit.' },
        { term: 'Preemption setting', detail: 'PreemptLowerPriority lets a Pod remove lower-priority Pods to make room. Never keeps the Pod’s queue priority but does not let it remove other Pods.' },
        { term: 'Will it fit?', detail: 'Preemption only helps if removing other Pods makes a node fit. Removed Pods get time to stop. A nominated node is a possible choice, not a promise.' },
        { term: 'PodDisruptionBudget', detail: 'The scheduler tries to respect PodDisruptionBudgets during preemption, but this is best effort. Use high priority carefully, and limit who can use it.' },
      ],
      exampleLabel: 'PRIORITY CLASSES AND A DEPLOYMENT',
      example: `apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: critical
value: 1000
globalDefault: false
preemptionPolicy: PreemptLowerPriority
description: "Important workloads that may preempt lower-priority Pods"
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: queue-only
value: 900
globalDefault: false
preemptionPolicy: Never
description: "Important workloads that do not preempt others"
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: standard-default
value: 100
# Set to true only after checking the cluster's existing global default.
globalDefault: false
description: "Optional default for newly admitted Pods"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: priority-demo
spec:
  replicas: 2
  selector:
    matchLabels:
      app: priority-demo
  template:
    metadata:
      labels:
        app: priority-demo
    spec:
      priorityClassName: critical
      containers:
        - name: web
          image: nginx:1.27
          resources:
            requests:
              cpu: 100m`,
      commandsLabel: 'APPLY AND INVESTIGATE',
      commands: `# Use a disposable cluster; check your context and namespace first.
# Save the example as priority-demo.yaml. PriorityClasses are cluster-scoped.
kubectl apply -f priority-demo.yaml
kubectl get priorityclasses
kubectl get pods -l app=priority-demo -o custom-columns=NAME:.metadata.name,CLASS:.spec.priorityClassName,PRIORITY:.spec.priority,NOMINATED:.status.nominatedNodeName
kubectl describe pods -l app=priority-demo
kubectl get events --sort-by=.lastTimestamp
# Cleanup only resources created for this exercise.
kubectl delete deployment priority-demo
kubectl delete priorityclass critical queue-only standard-default`,
      question: 'A high-priority Pod uses preemptionPolicy: Never. No node has room. What happens?',
      options: ['It removes lower-priority Pods', 'It waits for a node and does not remove other Pods', 'It skips node checks'],
      answer: 1,
      explanation: 'Never stops this Pod from removing other Pods. Its priority still affects queue order, and normal node checks still apply.',
      source: 'https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/',
    },
  },
  {
    id: 'autoscaling', title: 'Horizontal Pod autoscaling',
    body: 'Learn how an HPA uses measurements to choose how many copies of an app to run.',
    takeaway: 'An HPA can add or remove Pods. It cannot add machine capacity or fix missing measurements.',
    keywords: 'hpa horizontal pod autoscaler metrics server cpu utilization replicas scale',
    diagram: { nodes: ['Metrics', 'HPA', 'Workload'], links: ['compare', 'scale'] },
    steps: [
      { title: 'Get measurements', detail: 'The HPA reads measurements from a metrics API. CPU and memory measurements usually need metrics-server.' },
      { title: 'Compare with the goal', detail: 'The HPA compares the measurements with your target. To scale by CPU use, set CPU requests on the containers.' },
      { title: 'Change Pod count', detail: 'The HPA asks for more or fewer Pods within its limits. The cluster still needs room to run them.' },
    ],
    material: {
      title: 'Scale an app from its measurements', objective: 'Find why an HPA cannot read measurements or start more Pods.',
      concepts: [
        { term: 'Measurements', detail: 'Check the HPA status and the metrics API. Different measurements may need different providers.' },
        { term: 'CPU requests', detail: 'The HPA compares CPU use with the CPU requested by the containers. Without CPU requests, it may not be able to work out the percentage.' },
        { term: 'Pod limits and space', detail: 'minReplicas and maxReplicas set the smallest and largest Pod counts. Quotas, full nodes, slow startup, or app limits can still stop the app from scaling.' },
      ],
      exampleLabel: 'INSPECT AUTOSCALING', example: 'kubectl get hpa\nkubectl describe hpa <name>\nkubectl top pods',
      question: 'The HPA needs CPU measurements, but the metrics API is down. What happens?',
      options: ['It cannot use that measurement to choose a Pod count', 'It creates new nodes automatically', 'It reads CPU use from Pod labels'],
      answer: 0,
      explanation: 'The HPA needs a working source for its measurements. Check the HPA status and metrics API before changing its limits.',
      source: 'https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/',
    },
  },
  {
    id: 'rollouts', title: 'Rolling updates & rollbacks',
    body: 'Watch a Deployment update its Pods and learn what happens when you undo an update.',
    takeaway: 'A saved update may still fail. Check that the new Pods are ready.',
    keywords: 'deployment rollout history status undo rolling update revision strategy rollback',
    diagram: { nodes: ['New template', 'ReplicaSets', 'Rollout status'], links: ['replace gradually', 'verify'] },
    steps: [
      { title: 'Change the app settings', detail: 'A change to the Pod template makes a new Deployment revision. Check the image and settings before you update.' },
      { title: 'Watch the new Pods start', detail: 'The rollout settings control how old and new Pods are replaced. Readiness and free space affect how fast it can finish.' },
      { title: 'Check or undo the change', detail: 'Check rollout status, events, and revision history. Undoing a rollout restores the old Pod settings, but not outside changes such as a database update.' },
    ],
    material: {
      title: 'Update or undo a Deployment', objective: 'Find a stalled update and learn what undoing it can restore.',
      concepts: [
        { term: 'Rolling update', detail: 'maxSurge and maxUnavailable control how many new and old Pods can exist during an update. New Pods must become Ready for the update to continue.' },
        { term: 'Update status', detail: 'Check the Deployment, ReplicaSets, Pods, and events. An update can get stuck even if Kubernetes saved it.' },
        { term: 'What undo restores', detail: 'Undoing a Deployment restores older Pod settings. It does not undo database changes or other changes outside that Deployment.' },
      ],
      exampleLabel: 'INSPECT A ROLLOUT', example: 'kubectl rollout status deployment/<name> -n <namespace>\nkubectl rollout history deployment/<name> -n <namespace>\nkubectl get replicasets -n <namespace>\n# Restore the previous Pod template after reviewing the rollout:\nkubectl rollout undo deployment/<name> -n <namespace>',
      question: 'What does undoing a Deployment update restore?', options: ['The earlier Pod settings', 'All database data', 'Every deleted Kubernetes object'], answer: 0,
      explanation: 'Undoing the update restores the earlier Pod settings. Restore outside data separately.',
      source: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/',
    },
  },
  {
    id: 'service-types', title: 'Service types & endpoints',
    body: 'Learn how each Service type lets clients reach an app and how a Service finds its Pods.',
    takeaway: 'A Service needs matching, ready Pods and the right ports to send traffic.',
    keywords: 'clusterip nodeport loadbalancer service endpointslices ports targetport',
    diagram: { nodes: ['Client', 'Service type', 'Endpoint'], links: ['reach', 'forward'] },
    steps: [
      { title: 'Choose how to reach it', detail: 'ClusterIP is for clients inside the cluster. NodePort opens a port on each node. LoadBalancer asks another system to provide an outside address.' },
      { title: 'Check the ports and labels', detail: 'The Service port is where clients connect. targetPort is where the app listens. Labels tell the Service which Pods to use.' },
      { title: 'Check the Pods', detail: 'Check that matching Pods are Ready and that the ports are correct. A Service alone does not make an app healthy or reachable from outside.' },
    ],
    material: {
      title: 'Make an app reachable with a Service', objective: 'Choose a Service type and find why it has no working Pods.',
      concepts: [
        { term: 'ClusterIP', detail: 'ClusterIP gives the Service an inside-the-cluster address.' },
        { term: 'NodePort and LoadBalancer', detail: 'NodePort opens a port on each node. LoadBalancer asks a provider or controller to make an outside load balancer.' },
        { term: 'Service backends', detail: 'Check the Service’s label selector, Pod readiness, target port, and EndpointSlices. These checks show which Pods can receive traffic.' },
      ],
      exampleLabel: 'INSPECT SERVICE ROUTING', example: 'kubectl get services -A\nkubectl describe service <name> -n <namespace>\nkubectl get endpointslices -n <namespace>',
      question: 'Does every cluster create an outside load balancer for a LoadBalancer Service?', options: ['No, the cluster needs a system that can provide one', 'Yes, Kubernetes always provides one', 'Yes, even if the Service controller is missing'], answer: 0,
      explanation: 'The Service asks for a load balancer. The cluster needs a provider or controller to create it.',
      source: 'https://kubernetes.io/docs/concepts/services-networking/service/',
    },
  },
  {
    id: 'network-policy', title: 'NetworkPolicy & Pod connectivity',
    body: 'Learn how a NetworkPolicy chooses Pods and allows or blocks their network traffic.',
    takeaway: 'A network system must enforce NetworkPolicy rules. Rules from matching policies are added together.',
    keywords: 'networkpolicy ingress egress deny allow podselector namespaceSelector cni',
    diagram: { nodes: ['Source Pod', 'Policies', 'Destination'], links: ['egress', 'ingress'] },
    steps: [
      { title: 'Choose the Pods', detail: 'A NetworkPolicy uses labels to choose Pods in one namespace. It can control incoming or outgoing traffic.' },
      { title: 'Choose what is allowed', detail: 'Rules allow traffic from or to selected Pods, namespaces, or address ranges on selected ports. Matching rules add together.' },
      { title: 'Check both directions', detail: 'For two protected Pods to connect, the sender must allow outgoing traffic and the receiver must allow incoming traffic. Your network system must enforce the rules.' },
    ],
    material: {
      title: 'Control Pod network traffic', objective: 'Learn which Pods a policy selects and what traffic it allows.',
      concepts: [
        { term: 'Network support', detail: 'A NetworkPolicy only works if your cluster’s network system supports and applies it.' },
        { term: 'Traffic direction', detail: 'Incoming and outgoing traffic are separate. A policy only controls the direction and Pods it selects.' },
        { term: 'Rules work together', detail: 'If more than one policy matches, their allowed traffic is combined. A protected sender and receiver must both allow the connection.' },
        { term: 'Allow DNS', detail: 'If you block outgoing traffic, remember to allow the DNS requests your apps need.' },
      ],
      exampleLabel: 'INSPECT NETWORK POLICIES', example: 'kubectl get networkpolicy -A\nkubectl describe networkpolicy <name> -n <namespace>\nkubectl get pods -n <namespace> --show-labels',
      question: 'What must the cluster have for NetworkPolicy rules to work?', options: ['A network system that applies the rules', 'Only a namespace', 'Only a Service selector'], answer: 0,
      explanation: 'The cluster’s network system must apply NetworkPolicy rules. The policy object alone does not block traffic.',
      source: 'https://kubernetes.io/docs/concepts/services-networking/network-policies/',
    },
  },
  {
    id: 'gateway', title: 'Gateway API & Ingress',
    body: 'Learn how Gateway and Ingress rules send outside web traffic to a Service.',
    takeaway: 'Gateway and Ingress need a matching controller. Check the rules, Service, and ready Pods.',
    keywords: 'gateway api gatewayclass httproute ingress controller external http routing',
    diagram: { nodes: ['Gateway / Ingress', 'HTTP route', 'Service'], links: ['accept', 'forward'] },
    steps: [
      { title: 'Check the controller', detail: 'A controller must support the GatewayClass or IngressClass you chose. The rule files alone do not send traffic.' },
      { title: 'Set the route', detail: 'Gateway API uses a Gateway and a route such as HTTPRoute. Ingress uses Ingress rules handled by an Ingress controller.' },
      { title: 'Check each step', detail: 'If requests fail, check the controller, route status, host and path, Service port, and ready Pods.' },
    ],
    material: {
      title: 'Route web traffic into a cluster', objective: 'Learn what the route rules do and what controller makes them work.',
      concepts: [
        { term: 'Gateway API', detail: 'GatewayClass points to a controller. Gateway describes where traffic enters. HTTPRoute describes where web requests go.' },
        { term: 'Ingress', detail: 'An Ingress file describes web routes. An Ingress controller must read those rules and send traffic.' },
        { term: 'Check the route', detail: 'Before changing anything, check the route status, Service port, EndpointSlices, and app health.' },
      ],
      exampleLabel: 'INSPECT ROUTES WHEN INSTALLED', example: 'kubectl get gatewayclass,gateway,httproute -A\nkubectl get ingress -A\nkubectl get service,endpointslice -n <namespace>',
      question: 'Can an Ingress file send traffic by itself?', options: ['No, an Ingress controller must handle it', 'Yes, the API server forwards every request', 'Yes, etcd sends the traffic'], answer: 0,
      explanation: 'Ingress describes the route. An Ingress controller must read the rule and send the traffic.',
      source: 'https://kubernetes.io/docs/concepts/services-networking/gateway/',
    },
  },
  {
    id: 'volume-binding', title: 'Match a PV and PVC',
    body: 'Match a storage request to an existing volume and see why a claim may wait.',
    takeaway: 'The volume must match the request. A bound claim does not prove that a Pod can use it.',
    keywords: 'persistent volume claim pv pvc static binding capacity access mode readwriteonce readwritemany hostpath',
    diagram: { nodes: ['PVC request', 'PV fit', 'Pod mount'], links: ['match', 'use claim'] },
    steps: [
      { title: 'Ask for storage', detail: 'A PVC asks for a size, access mode, and StorageClass. It can also name a specific PV.' },
      { title: 'Find a match', detail: 'The PV must be available and meet the request. Naming a PV does not skip the size, class, or access-mode checks.' },
      { title: 'Use the volume', detail: 'A Pod can use a bound PVC. The storage driver, node, and other settings must still allow the mount.' },
    ],
    material: {
      title: 'From storage request to mounted volume',
      objective: 'Find why a claim is waiting and what to check after it binds.',
      concepts: [
        { term: 'Size and class', detail: 'A PV must have enough space and the requested StorageClass. An empty storageClassName means the claim should not use dynamic provisioning.' },
        { term: 'Access modes', detail: 'ReadWriteOnce allows read-write use from one node. ReadWriteMany allows multiple nodes if the storage supports it. ReadWriteOncePod limits use to one Pod and needs a CSI driver.' },
        { term: 'Named volume', detail: 'A PVC can name a PV with volumeName. The PV must still be free and match the requested size, class, and access mode.' },
        { term: 'Mount and cleanup', detail: 'Bound means the PV is linked to the PVC. It does not prove that a Pod can mount it. The reclaim policy controls what happens after the PVC is deleted; Retain is not a backup.' },
        { term: 'hostPath is for practice', detail: 'This example uses a folder on one node to show the fields. Do not use hostPath as shared storage for a real multi-node cluster.' },
      ],
      exampleLabel: 'INSPECT A CLAIM AND VOLUME',
      example: `kubectl get pvc -n shop
kubectl describe pvc data-claim -n shop
kubectl get pv training-pv
kubectl describe pv training-pv
# After a Pod uses the claim, inspect the Pod and its events.
kubectl describe pod <pod-name> -n shop`,
      question: 'A PVC is Bound. Does that prove the app can use the storage?',
      options: ['No; the Pod must still mount and use it', 'Yes; all mounts are guaranteed to work', 'Yes; Kubernetes made a backup'],
      answer: 0,
      explanation: 'Binding links the PV and PVC. The Pod, node, or storage driver can still stop the mount from working.',
      source: 'https://kubernetes.io/docs/concepts/storage/persistent-volumes/',
    },
  },
  {
    id: 'provisioning', title: 'Storage classes & volume lifecycle',
    body: 'See how a storage request can create and connect a volume to a Pod.',
    takeaway: 'The StorageClass and driver decide how storage is made. The reclaim policy decides what happens after a claim is deleted.',
    keywords: 'storageclass dynamic provisioning pvc pv reclaim policy waitforfirstconsumer access modes csi',
    diagram: { nodes: ['PVC', 'StorageClass', 'PV'], links: ['request', 'provision & bind'] },
    steps: [
      { title: 'Ask for storage', detail: 'A PVC can name a StorageClass or use the default. It asks for space and says how the volume will be used.' },
      { title: 'Create and connect it', detail: 'A storage driver can make a PV for the claim. With WaitForFirstConsumer, Kubernetes may wait until it knows where the Pod can run.' },
      { title: 'Check before cleanup', detail: 'Before deleting a claim, check the reclaim policy. Retain keeps the volume for manual handling; Delete may remove it. Backups are separate.' },
    ],
    material: {
      title: 'Provide storage safely', objective: 'Learn why a claim is waiting and what deletion may do to its data.',
      concepts: [
        { term: 'Dynamic provisioning', detail: 'A StorageClass tells a storage driver how to make a volume. The driver and storage system must be working.' },
        { term: 'WaitForFirstConsumer', detail: 'This setting waits for a Pod before choosing or making a volume. The claim may stay Pending until Kubernetes knows where the Pod can run.' },
        { term: 'Access modes', detail: 'Access modes describe how a volume can be mounted. They do not stop apps from writing files in other ways.' },
        { term: 'Reclaim policy', detail: 'Delete may remove the real storage after the claim is deleted. Retain keeps the volume for an admin to handle. Check your storage system and backups.' },
      ],
      exampleLabel: 'INSPECT A CLAIM', example: 'kubectl get storageclass\nkubectl get pvc -A\nkubectl get pv\nkubectl describe pvc <claim-name> -n <namespace>',
      question: 'Why might a WaitForFirstConsumer claim wait before a Pod uses it?', options: ['Kubernetes waits for the Pod to help choose a place for the volume', 'Every claim must bind right away', 'DNS is always broken'], answer: 0,
      explanation: 'Kubernetes may wait for a Pod so it can choose storage that works with the Pod’s node.',
      source: 'https://kubernetes.io/docs/concepts/storage/storage-classes/',
    },
  },
  {
    id: 'cluster-troubleshooting', title: 'Troubleshoot clusters & nodes',
    body: 'Find out what is broken, then check the right part of the cluster.',
    takeaway: 'Start by finding what is affected. A node problem and an API problem need different checks.',
    keywords: 'cluster node notready kubelet api server control plane etcd events troubleshoot',
    diagram: { nodes: ['Scope impact', 'Node / API', 'Component evidence'], links: ['isolate', 'inspect'] },
    steps: [
      { title: 'Find what is affected', detail: 'Is one app broken, one node down, or the whole API unavailable? Check your cluster context and access first.' },
      { title: 'Check the node or control plane', detail: 'If the API works, check node status, events, and system Pods. If it does not, use approved access on the machine to check kubelet, the runtime, and etcd.' },
      { title: 'Plan a safe fix', detail: 'Save the evidence and understand which parts depend on each other. Make one planned change, then check the cluster and apps again.' },
    ],
    material: {
      title: 'Find where the problem starts', objective: 'Choose useful checks and know when kubectl will not work.',
      concepts: [
        { term: 'Node NotReady', detail: 'Check the node’s status and events. Then follow approved steps to check kubelet, the runtime, network, and machine resources.' },
        { term: 'Control plane', detail: 'If the API works, check system Pods and events. If it is down, kubectl may fail. Use approved tools on the control-plane machine.' },
        { term: 'Safe recovery', detail: 'Do not restart or replace control-plane parts without a plan. Keep enough etcd members online, save evidence, and follow tested steps.' },
      ],
      exampleLabel: 'INSPECT IF API IS REACHABLE', example: 'kubectl get nodes\nkubectl describe node <node-name>\nkubectl get pods -n kube-system\nkubectl get events -A --sort-by=.lastTimestamp',
      question: 'The API server is not reachable. What should you do?', options: ['Use approved checks on the control-plane machine', 'Assume kubectl will still work', 'Delete every app namespace'], answer: 0,
      explanation: 'kubectl needs the API server. If it is down, use approved checks on the control-plane machine.',
      source: 'https://kubernetes.io/docs/tasks/debug/debug-cluster/',
    },
  },
  {
    id: 'workload-troubleshooting', title: 'Logs, metrics & workload diagnosis',
    body: 'Use Pod status, events, logs, and resource measurements to find why an app is failing.',
    takeaway: 'Check more than one clue. A single status or measurement may not show the full problem.',
    keywords: 'logs previous metrics top events crashloopbackoff resource usage troubleshoot container',
    diagram: { nodes: ['Pod status', 'Logs & events', 'Metrics'], links: ['inspect', 'correlate'] },
    steps: [
      { title: 'Check the Pod', detail: 'Is the Pod Ready? Is it restarting? Are its containers waiting or stopped? Which node is it using?' },
      { title: 'Read clues', detail: 'Check events and container logs. If a container restarted, kubectl logs --previous may show its last logs.' },
      { title: 'Check resource use', detail: 'Use kubectl top if the cluster has resource measurements. Compare CPU and memory use with the Pod’s requests, limits, and node health.' },
    ],
    material: {
      title: 'Use clues to find the problem', objective: 'Choose checks for a restarting app or one that needs more CPU or memory.',
      concepts: [
        { term: 'Events and status', detail: 'Pod details and events can explain why a Pod cannot start, a health check failed, or a container stopped.' },
        { term: 'Logs', detail: 'Choose the right Pod and container. Add --previous to ask for logs from the last container, if they are still available.' },
        { term: 'CPU and memory use', detail: 'kubectl top reads measurements from the cluster’s metrics API. If it shows no data, that does not mean the app uses nothing.' },
      ],
      exampleLabel: 'COLLECT WORKLOAD SIGNALS', example: 'kubectl describe pod <pod-name> -n <namespace>\nkubectl logs <pod-name> -n <namespace> --previous\nkubectl top pods -n <namespace>',
      question: 'What does kubectl logs --previous show?', options: ['Logs from the last container, if they are still available', 'All events in the cluster', 'CPU requests for every node'], answer: 0,
      explanation: '--previous asks for logs from the last container that ran in the Pod.',
      source: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/',
    },
  },
  {
    id: 'jsonpath', title: 'Query Kubernetes resources with JSONPath',
    body: 'Use JSONPath to pick fields from Kubernetes objects and filter the results.',
    takeaway: 'Start with the right field name, then check that the output matches what you wanted.',
    keywords: 'jsonpath kubectl query filter fields output custom-columns resource inspection',
    diagram: { nodes: ['API objects', 'JSONPath query', 'Focused output'], links: ['select fields', 'filter results'] },
    steps: [
      { title: 'Choose what to look at', detail: 'First choose the resource and namespace. JSONPath reads the objects kubectl returns; it does not change them.' },
      { title: 'Pick fields or filter items', detail: 'Use a field path such as .metadata.name to show a Pod name. Use a filter to show only Pods with a certain status.' },
      { title: 'Check the result', detail: 'Quotes work differently in different command shells. Compare the result with normal kubectl output, especially if it is empty.' },
    ],
    material: {
      title: 'Show only the fields you need',
      objective: 'Use kubectl JSONPath to show or filter information without changing the cluster.',
      concepts: [
        { term: 'Field paths', detail: 'A JSONPath expression follows field names in an object. For example, .metadata.name shows the object’s name.' },
        { term: 'Lists and filters', detail: '.items[*] means “look at every item.” A filter can keep only items whose status is Running.' },
        { term: 'Format the output', detail: 'Use range and end to print one line for each item. Add {"\\t"} for a tab or {"\\n"} for a new line. kubectl JSONPath does not support regular expressions.' },
        { term: 'Check before you trust it', detail: 'JSONPath only formats the objects kubectl returns. Check the namespace and object type, then compare new queries with normal output.' },
      ],
      exampleLabel: 'LIST RUNNING POD NAMES',
      example: `kubectl get pods -n cka-practice -o=jsonpath='{range .items[?(@.status.phase=="Running")]}{.metadata.name}{"\\n"}{end}'`,
      question: 'Which Pods does this filter show?', options: ['Pods whose status is Running', 'Pods on every node', 'Pods with a matching label'], answer: 0,
      explanation: 'The filter keeps items whose status.phase is Running, then prints each matching Pod name.',
      source: 'https://kubernetes.io/docs/reference/kubectl/jsonpath/',
    },
  },
  {
    id: 'container-images', title: 'Build and modify container images',
    body: 'Edit a Dockerfile, build an image, publish it to a registry, and update a workload to use that exact image.',
    takeaway: 'A local image build is not available to cluster nodes until the image is published or otherwise distributed, and a Pod template must reference the new image.',
    keywords: 'container image dockerfile build modify docker podman buildah registry tag digest imagepullpolicy nonroot multistage',
    diagram: { nodes: ['Dockerfile + context', 'Built image', 'Registry to Deployment'], links: ['build & tag', 'push & deploy'] },
    steps: [
      { title: 'Modify the recipe', detail: 'Start from a trusted base image and a reviewed build context. A multi-stage build can keep compilers and development dependencies out of the runtime image. A non-root user is useful defense in depth, not a guarantee of safety.' },
      { title: 'Build and identify it', detail: 'Build with a distinct release tag and retain the resulting digest. Tags are labels and can be moved unless the registry enforces immutability; a digest identifies exact content.' },
      { title: 'Publish and roll out', detail: 'Push to a registry the cluster can reach, then update the Deployment Pod template to the same image reference. Watch the rollout and verify app behavior; updating a registry tag alone does not change existing Pods.' },
    ],
    material: {
      title: 'From Dockerfile to running image', objective: 'Trace the build context, tag, registry, and Deployment reference as one delivery path.',
      concepts: [
        { term: 'Build context and Dockerfile', detail: 'The builder uses files from the build context and instructions in the Dockerfile. Exclude credentials, local dependencies, and unrelated files with .dockerignore; never bake secrets into an image.' },
        { term: 'Multi-stage and runtime image', detail: 'A build stage can compile or package the app; a later runtime stage copies only what it needs. Review base image provenance, dependency locks, and the actual runtime user.' },
        { term: 'Tag versus digest', detail: 'A tag is a human-readable reference that a registry may allow users to move. A digest identifies specific image content. Unique release tags improve traceability; enforce immutability in the registry or deploy by digest when required.' },
        { term: 'Registry and pull policy', detail: 'Nodes need a reachable registry and, for private registries, correctly scoped pull credentials. Moving a tag in the registry alone does not change a Deployment Pod template or replace its running Pods. Changing the image reference in the Deployment Pod template creates a new ReplicaSet and starts a rollout. Kubernetes defaults imagePullPolicy when the object is first created; editing the image reference later does not automatically recalculate that policy.' },
      ],
      exampleLabel: 'BUILD, PUBLISH, AND UPDATE A RELEASE',
      example: `# In the directory containing the Dockerfile and .dockerignore.
# Use an authenticated credential helper; do not put credentials in this command.
docker build --pull -t registry.example.com/team/catalog-api:1.4.2 .
docker push registry.example.com/team/catalog-api:1.4.2
# In a disposable or approved target cluster; the container is named app.
kubectl set image deployment/catalog-api app=registry.example.com/team/catalog-api:1.4.2 -n shop
kubectl rollout status deployment/catalog-api -n shop
kubectl get pods -n shop -l app=catalog-api -o wide`,
      question: 'You pushed a new image to a registry, but the running Deployment still uses the old version. What must happen next?',
      options: ['Change the Deployment Pod template to the new image reference and verify its rollout', 'Wait for the registry to change the already-running containers', 'Delete every node so it downloads the new image'], answer: 0,
      explanation: 'A registry push does not update a workload. Change the Pod template to the new image reference, then watch the rollout and verify the application.' ,
      source: 'https://docs.docker.com/build/building/best-practices/',
    },
  },
  {
    id: 'deployment-strategies', title: 'Blue/green and canary releases',
    body: 'Compare switching a Service between two healthy versions with gradually weighting traffic to a canary.',
    takeaway: 'A Service selector switch is blue/green; weighted canary traffic needs a routing implementation that supports weights.',
    keywords: 'blue green blue-green canary traffic splitting deployment strategy httproute gateway api service selector weight rollout',
    diagram: { nodes: ['Blue + green workloads', 'Traffic control', 'Observe & promote'], links: ['select or weight', 'verify / rollback'] },
    steps: [
      { title: 'Prepare both versions', detail: 'Run distinct blue and green workloads with enough capacity and compatible application/data changes. Keep the stable version available while you test the candidate.' },
      { title: 'Choose the traffic mechanism', detail: 'Blue/green can switch a Service selector from blue to green, moving new Service traffic to the selected Pods. A canary splits traffic by configured weights using a suitable Gateway API controller, service mesh, or other capable router; a plain Service selector is not weighted.' },
      { title: 'Observe, promote, or roll back', detail: 'Check errors, latency, and application-specific signals at each stage. Increase traffic only when safe; send it back to the stable version if signals worsen. Configured weights do not guarantee an exact observed request percentage.' },
    ],
    material: {
      title: 'Select or split production traffic', objective: 'Observe how the chosen traffic control changes which version receives requests.',
      concepts: [
        { term: 'Blue/green with a Service', detail: 'Keep two Deployments running and label their Pods distinctly. A Service selector such as track=blue selects the blue pool; changing it to track=green switches the selected backend set. This is a cutover, not a gradual weight ramp.' },
        { term: 'Canary with weighted routes', detail: 'An HTTPRoute can list multiple backendRefs with relative weights. A compatible Gateway API controller must implement the route. A service mesh or another traffic system can offer different controls; verify its behavior.' },
        { term: 'Health and rollback', detail: 'Check application metrics and user-facing behavior before promoting. Keep the old version available for rollback, and ensure database and API changes remain compatible across versions.' },
        { term: 'Limits of a percentage', detail: 'Gateway API weights are proportional values within a rule; controllers may approximate observed traffic and distribution can vary. Kubernetes Services alone do not promise weighted load distribution between versions.' },
      ],
      exampleLabel: 'WEIGHT A CANARY WITH GATEWAY API',
      example: `apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: catalog-route
  namespace: shop
spec:
  parentRefs:
    - name: shop-gateway
  hostnames:
    - catalog.example.com
  rules:
    - backendRefs:
        - name: catalog-blue
          port: 8080
          weight: 90
        - name: catalog-green
          port: 8080
          weight: 10`,
      question: 'Which statement correctly distinguishes a canary from blue/green using a plain Service?',
      options: ['A plain Service selector provides exact 10/90 weighted routing', 'Blue/green can switch a Service selector; weighted canary needs a Gateway/controller, mesh, or other weighted router', 'Both strategies require deleting the stable version before testing'], answer: 1,
      explanation: 'A Service selector chooses matching Pods but does not assign weights between versions. Weighted canary needs a traffic implementation that supports and applies configured weights.',
      source: 'https://gateway-api.sigs.k8s.io/guides/user-guides/traffic-splitting/',
    },
  }
]
