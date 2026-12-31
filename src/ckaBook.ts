export type BookSection = { heading: string; body: string }

export type BookChapter = { sections: [BookSection, BookSection, BookSection] }

export const ckaBook: Record<string, BookChapter> = {
  architecture: {
    sections: [
      { heading: 'How a request becomes a running app', body: 'A Kubernetes cluster has a control plane and worker nodes. You send a request to the API server, usually with kubectl. The API server checks the request and stores accepted state in etcd. Controllers notice the new request and create or update other objects. For a Deployment, this usually means a ReplicaSet and then Pods. The scheduler chooses a node for each Pod, and that node’s kubelet asks the container runtime to start its containers.' },
      { heading: 'Follow the work, not just the command', body: 'A successful kubectl apply only says the API accepted the object. It does not say the app is running. Check the Deployment, ReplicaSet, Pod, node, events, and container state to see each step. The API server and etcd manage and store cluster information; they do not carry normal requests from clients to app containers. Services and the cluster network handle that traffic path.' },
      { heading: 'Keep management and app traffic separate', body: 'Use the API path to create, inspect, and change objects. Use the data path to carry a client request to an application. A healthy API does not guarantee app traffic works, and an API outage does not always stop already-running containers. When a symptom occurs, identify which path is failing before choosing a component to inspect.' },
    ],
  },
  'getting-started': {
    sections: [
      { heading: 'Know where kubectl will send changes', body: 'kubectl reads connection and identity details from kubeconfig. A context combines a cluster, a user, and sometimes a default namespace. The active context decides which cluster receives your command. This is why a command that looks harmless in a practice cluster can be risky if the active context points to a shared or production cluster.' },
      { heading: 'Use a safe first-check routine', body: 'Before changing anything, run kubectl config current-context, kubectl cluster-info, and kubectl get nodes. Check the namespace and account too. A missing connection, expired credential, or denied permission is different from a broken workload. Use a disposable cluster for experiments, and read manifests before applying them so you know which objects and namespaces they will change.' },
      { heading: 'Know what the common commands do', body: 'kubectl get gives a summary, describe adds conditions and events, and logs shows container output. apply creates or updates objects from a manifest; delete removes objects. Use -n to set a namespace explicitly. For changes that could disrupt a workload, first inspect the target, save the current configuration when needed, and confirm the result after the command.' },
    ],
  },
  terminology: {
    sections: [
      { heading: 'How the main objects fit together', body: 'A Deployment describes an app and the number of copies you want. It creates a ReplicaSet, which keeps the requested number of Pods. A Pod runs one or more containers together. A Service gives clients a steady way to reach matching Pods, even when those Pods are replaced and receive new IP addresses.' },
      { heading: 'Tell similar-looking objects apart', body: 'These objects have different jobs. The Deployment controls app copies; the Service does not create Pods. Labels describe objects, while selectors find objects with matching labels. Namespaces group many objects, but do not by themselves block network traffic. When diagnosing an app, identify each object and follow its links rather than assuming one object does every job.' },
      { heading: 'Trace ownership and selection', body: 'An owner reference shows which controller manages a dependent object. A Deployment owns ReplicaSets, and ReplicaSets own Pods. Labels are ordinary key-value data; selectors are the rules that match those labels. A typo in labels can leave a Service with no backends or let two controllers act on the same Pods, so compare both sides when behavior is unexpected.' },
    ],
  },
  api: {
    sections: [
      { heading: 'An API object is a saved record', body: 'Kubernetes stores objects such as Pods, Services, and Deployments through its API. In a manifest, apiVersion and kind tell Kubernetes which object format to use; metadata gives it a name and optional namespace; spec holds the settings you request. The API server checks permissions and validates fields before it saves an object.' },
      { heading: 'Spec, status, and controllers', body: 'spec is the requested setup. status is the latest information reported by Kubernetes components. Controllers compare the two and take steps toward the requested setup. For example, a Deployment can be saved before any Pod is ready. Read the object’s status and events after creation; an accepted API request is not proof that the requested work has finished.' },
      { heading: 'Read manifests as structured data', body: 'YAML indentation determines which field belongs to which object. Use kubectl explain to inspect a field’s meaning and parent path, and use kubectl get -o yaml to inspect the live object. Client-side dry run can show a proposed object; server-side dry run asks the API to validate it without saving it. Neither dry run proves that containers will start.' },
    ],
  },
  namespaces: {
    sections: [
      { heading: 'What a namespace separates', body: 'A namespace groups namespaced objects such as Pods, Services, and ConfigMaps. Two teams can each create a Service called api in different namespaces. A command without -n uses the context’s default namespace, or default if none was set. Nodes and PersistentVolumes are examples of objects that are not namespaced.' },
      { heading: 'A namespace is not a security wall', body: 'Namespaces help organize work, but they do not automatically stop users or Pods from reaching other namespaces. RBAC controls who may use the Kubernetes API. NetworkPolicy can limit Pod network traffic when the cluster network plugin enforces it. ResourceQuota and LimitRange can control resource use. Use the control that matches the problem instead of expecting a namespace to provide every kind of isolation.' },
      { heading: 'Namespace scope changes command results', body: 'Most workload objects are looked up within one namespace, so kubectl get pods may show a different result from kubectl get pods -A. A RoleBinding in a namespace grants permissions there; a ClusterRoleBinding can grant access cluster-wide. Namespace deletion also removes namespaced resources, so verify the active context and all affected workloads before deleting one.' },
    ],
  },
  'resource-quota': {
    sections: [
      { heading: 'How the quota check works', body: 'A ResourceQuota sets a shared budget for selected objects or resource requests and limits in one namespace. When a controller asks the API to create a Pod, the API checks the quota before saving it. A quota violation rejects that Pod request. The Deployment may still exist and keep asking for its desired number of replicas, so its ready count can stay lower.' },
      { heading: 'Find the rejecting layer', body: 'Use kubectl describe resourcequota to compare used values with hard limits. Then inspect the ReplicaSet events for the error returned when it tried to create a Pod. A rejected Pod is not a Pending Pod: rejected means no Pod object was saved; Pending means a Pod exists but has not started. Requests and limits may need values supplied by the Pod or a LimitRange.' },
      { heading: 'Know which resources are counted', body: 'A quota can count objects such as Pods and Secrets, or total requests and limits for CPU and memory. Some quota types require every new Pod to define requests or limits before admission. A LimitRange can supply defaults, but defaults also affect the values charged to the quota. Check both policies when a Pod request is rejected.' },
    ],
  },
  kubeadm: {
    sections: [
      { heading: 'What kubeadm sets up', body: 'kubeadm helps configure a Kubernetes control plane and join worker machines. It does not supply every cluster service. Each machine needs compatible Kubernetes packages and a container runtime. The control plane also needs a Pod network add-on so Pods can communicate. Version, operating-system, port, time, and cgroup settings must fit the current installation guide.' },
      { heading: 'Build in a safe order', body: 'Prepare and check the machines first, then initialize the control plane with the correct API endpoint and Pod address range. Install a compatible network add-on before treating the cluster as ready. Join each worker with its complete generated command, and keep join tokens and kubeconfig files private. Verify nodes and system Pods after each step; a successful init command alone is not a healthy cluster.' },
      { heading: 'Understand the network values', body: 'The Pod CIDR is the address range assigned to Pods and must fit the chosen network add-on and the rest of the environment. The control-plane endpoint is the stable address used by clients and joining nodes; a multi-control-plane setup generally needs a load balancer. Do not copy example ranges or endpoints without checking for conflicts in your network.' },
    ],
  },
  'static-pods': {
    sections: [
      { heading: 'The local file controls the Pod', body: 'A kubelet can watch a configured folder for static Pod manifests. When it finds a valid file, it asks the container runtime to run the Pod on that same machine. The API may show a mirror Pod so administrators can inspect it with kubectl. The mirror is only a record: it is not the source of the Pod settings.' },
      { heading: 'Diagnose the machine that owns it', body: 'If a static Pod is broken, check the configured manifest folder, kubelet logs, and runtime state on its node. If the API server is down, kubectl may not work, so approved host access is important. Deleting a mirror Pod does not stop the local Pod; the kubelet can recreate the mirror. Editing a control-plane manifest can interrupt the cluster, so practice only with an isolated test file.' },
      { heading: 'Keep the watched folder clean', body: 'The kubelet reads every file in its static Pod folder except hidden files (names starting with a dot), whatever the extension. Do not leave any backup or copy in the manifest directory; move it elsewhere, because it could be read as another Pod definition. Confirm the configured path instead of assuming every cluster uses the kubeadm default.' },
    ],
  },
  'cluster-lifecycle': {
    sections: [
      { heading: 'Availability needs healthy parts', body: 'A highly available control plane usually has multiple API servers and a shared address that clients can reach. The load balancer, network, certificates, and each API server must be set up correctly. If etcd is stacked, its members run with the control-plane nodes; external etcd uses separate machines. These layouts have different failure and maintenance steps.' },
      { heading: 'Protect etcd and plan node maintenance', body: 'Etcd needs a majority of its members to agree before it can accept changes. With three members, two must remain available, so only one can be lost at a time. Backups protect recovery; extra members do not replace backups. Before maintaining a node, check capacity, PodDisruptionBudgets, and system workloads. Cordon marks the node unschedulable for ordinary scheduler placement; it does not evict existing Pods. DaemonSet Pods and other Pods tolerating the unschedulable taint may still schedule there, and a Pod with spec.nodeName bypasses the scheduler. Drain is a separate eviction operation that can stop or wait on disruption safeguards.' },
      { heading: 'Plan for failure and recovery separately', body: 'High availability keeps the service running through some failures; disaster recovery restores state after a larger failure or data loss. Write down member locations, API endpoints, backup storage, and recovery steps. Test the steps in an isolated environment. A backup that has never been restored is an untested assumption, and a replica in the same failure zone may not protect against a zone outage.' },
    ],
  },
  'kubeadm-upgrade': {
    sections: [
      { heading: 'Upgrade in supported steps', body: 'Kubernetes components have version-skew rules. Choose a supported target and follow the guide for that exact version; do not skip a minor version unless the guide allows it. Back up etcd and separately back up application data. Check add-ons, available space, and PodDisruptionBudgets before starting, because an upgrade can expose problems that were already present.' },
      { heading: 'Move one node at a time', body: 'Upgrade control-plane components in the documented order, then upgrade workers. For worker maintenance, cordon the node and drain eligible Pods before changing packages. A drain can stop when a PodDisruptionBudget protects an app or a Pod has local data. Do not bypass that protection blindly. After updating kubelet, check the node and its workloads before uncordoning it.' },
      { heading: 'Separate package and workload health', body: 'A successful kubeadm upgrade command means that step completed; it does not prove that every add-on or app works with the new version. Check API health, node versions, system Pods, networking, DNS, and application behavior after each stage. Keep the node unschedulable until checks pass. If the upgrade stalls, use the version-specific recovery guidance rather than repeating commands blindly.' },
    ],
  },
  'etcd-recovery': {
    sections: [
      { heading: 'What an etcd snapshot contains', body: 'Etcd stores Kubernetes API data at a point in time, including configuration and Secret objects. A snapshot does not contain files stored on application volumes or in external databases. Protect snapshot files as sensitive data. Use tools and certificates that match the cluster’s etcd version, and record where the snapshot came from.' },
      { heading: 'A restore is a controlled rebuild', body: 'Checking snapshot metadata is useful, but it does not prove that a restore will work. Restore into a new empty data directory in an isolated recovery environment, then follow the documented member and endpoint setup. The restored API starts from the snapshot time, so later cluster changes may be missing. Follow the version-specific guidance for revision bumps and compaction, and restore app data separately.' },
      { heading: 'Protect the recovery point', body: 'A snapshot may contain Secrets and other sensitive object data, so restrict who can read or copy it. Use a consistent snapshot procedure and record the time, etcd version, and required certificates. Keep a protected copy away from the cluster it is meant to recover. Practice starting the restored control plane and checking known objects before relying on the backup during an incident.' },
    ],
  },
  'cluster-extensions': {
    sections: [
      { heading: 'Three interfaces, three jobs', body: 'CRI is how kubelet asks a container runtime to start and manage containers. CNI is used to set up Pod networking. CSI connects Kubernetes to storage systems and their drivers. These interfaces connect Kubernetes to separate components; a problem in one does not automatically mean the app itself is broken.' },
      { heading: 'Trace errors to the right component', body: 'For a container start problem, check kubelet and the runtime endpoint. For a Pod network problem, check CNI setup, system Pods, and sandbox events. For a storage problem, check the claim, volume, CSI driver, and driver events. A listed driver or healthy system Pod is only one clue; confirm that the specific workload operation succeeded.' },
      { heading: 'Check version and configuration compatibility', body: 'The kubelet, runtime, network add-on, and storage driver communicate through defined interfaces, but each still has supported versions and configuration requirements. A mismatch can appear during Pod startup, networking, or volume mounting. Read the component’s status and logs, verify the endpoint and configuration it uses, and compare versions with the supported compatibility information for the cluster.' },
    ],
  },
  'helm-kustomize': {
    sections: [
      { heading: 'Helm packages and Kustomize overlays', body: 'A Helm chart is a package of templates and default values. A Helm release is one installed instance of that chart, with a history of release changes. Kustomize starts with Kubernetes YAML and applies overlays for differences such as a namespace or image. Both can produce resources, but Kustomize does not keep Helm release history.' },
      { heading: 'Preview before applying', body: 'Render the chart or overlay and inspect the resulting objects before changing a cluster. Look for cluster-wide permissions, Secrets, storage, and settings that may affect existing workloads. After installation, check the actual Pods and services, not only the tool’s success message. A rollback can restore resource settings but cannot undo every external effect, such as a database migration.' },
      { heading: 'Track the source of truth', body: 'A Helm release stores the chart and values used for an installation. Kustomize builds final manifests from a base and overlays. If another system such as GitOps manages the same objects, a manual change may be overwritten during its next sync. Decide which tool owns the desired configuration, keep changes in that source, and inspect diffs before applying them.' },
    ],
  },
  operators: {
    sections: [
      { heading: 'A new kind is not a running controller', body: 'A CustomResourceDefinition (CRD) teaches the API server a new object kind and its fields. A custom resource is one saved object of that kind. The CRD validates and stores the object; it does not perform the work described by that object.' },
      { heading: 'An operator performs the work', body: 'An operator is a controller packaged to manage an application or service. It watches custom resources and other cluster state, then takes actions such as creating Deployments or certificates. To troubleshoot, check that the CRD exists, the operator Pod is healthy, its permissions are sufficient, and its events or logs explain the custom resource’s status. Installing an operator can add broad permissions, so review them first.' },
      { heading: 'Follow the feedback loop', body: 'A custom resource describes a goal, while its status reports what the operator has observed or completed. The operator may create several child objects and keep checking them over time. A resource can be accepted by the API but remain unready if the controller is stopped, lacks permissions, or cannot reach an external service. Follow owner references, conditions, events, and controller logs.' },
    ],
  },
  deployments: {
    sections: [
      { heading: 'Desired replicas and ownership', body: 'A Deployment stores a Pod template and the number of replicas you want. It manages a ReplicaSet, which creates or removes Pods to match that number. If a Pod disappears, the controller creates a new Pod; it does not repair the old Pod in place. The scheduler still needs a suitable node, and the container must start before the replica becomes Ready.' },
      { heading: 'Updates change the Pod template', body: 'Changing the image or another Pod-template field creates a new ReplicaSet. The Deployment gradually moves replicas from the old set to the new one according to its rollout settings. A scale change changes the replica count but does not itself create a new revision. Use rollout status, ReplicaSets, Pod conditions, and events together to learn whether an update is progressing or stuck.' },
      { heading: 'Selectors and templates must agree', body: 'The Deployment selector identifies which Pods belong to it, and the Pod template must carry labels that match that selector. Keep selectors distinct between workloads so controllers do not compete over the same Pods. Image, command, environment, probes, and resources live in the Pod template. Changing those fields creates a new revision; changing only Deployment metadata usually does not.' },
    ],
  },
  'container-images': {
    sections: [
      { heading: 'Build from a deliberate context', body: 'A container image combines application files and dependencies for a runtime. The Dockerfile describes build instructions and the build context provides files to those instructions. Use .dockerignore to exclude credentials and local files, pin or review base images, and avoid placing secrets in layers or build arguments.' },
      { heading: 'Separate build tools from runtime', body: 'A multi-stage Dockerfile can install build dependencies in one stage and copy only runtime artifacts into another. Choose a trusted base image and run as a non-root user when supported. These are defense-in-depth practices; inspect dependencies, permissions, and the actual image as well.' },
      { heading: 'Publish the reference the Pod will use', body: 'Build and push a specific release reference to a registry reachable by cluster nodes. Tags are mutable unless the registry prevents overwrite; a digest identifies exact content. Update the Deployment Pod template, check registry credentials and pull policy, then inspect rollout status, events, and application health. When a pull fails, compare the requested image reference and digest with registry contents, then check Pod events, image pull policy, node reachability, and credential scope without exposing registry secrets.' },
    ],
  },
  'deployment-strategies': {
    sections: [
      { heading: 'Blue/green changes the selected pool', body: 'Keep the stable and candidate workloads running with distinct labels. A Service selector can switch its selected Pods from blue to green after the candidate is ready. This is a cutover, not a gradual percentage split; retain the old pool until the new one is verified.' },
      { heading: 'Canary routes can assign weights', body: 'A supporting Gateway API controller can interpret HTTPRoute backend references with relative weights; a service mesh or another capable router may provide similar controls. A plain Kubernetes Service selects matching Pods and does not implement weighted traffic between application versions. Confirm the controller supports the fields and observe real traffic.' },
      { heading: 'Roll out using health evidence', body: 'Progress traffic only while error rates, latency, and app-specific signals remain acceptable. Roll back the route or selector when the candidate regresses. Compatible database and API changes, enough capacity, readiness, and a verified stable backend are prerequisites; a configured weight is not a guarantee of an exact observed split. Define a health observation window, account for long-lived connections, and verify that rollback is compatible with the current database schema before retiring either workload.' },
    ],
  },
  rollouts: {
    sections: [
      { heading: 'What happens during a rolling update', body: 'When a Deployment’s Pod template changes, Kubernetes creates Pods from the new template and removes old Pods over time. maxSurge controls how many extra Pods may exist during the update; maxUnavailable controls how many replicas may be unavailable. These settings trade speed and resource use against availability. New Pods must become Ready for a healthy rollout.' },
      { heading: 'Rollback restores only the Deployment template', body: 'A rollout can stall because an image cannot be pulled, a probe fails, or a Pod cannot be scheduled. Read the Deployment status and events, then inspect the new Pods. kubectl rollout undo selects an earlier Pod template from rollout history. It does not undo changes made outside the Deployment, so database and configuration changes need their own recovery plan.' },
      { heading: 'Pause, resume, and record changes', body: 'Pausing a Deployment lets you make several Pod-template edits before a rollout begins. Resume it after the intended changes are complete, then watch the rollout. Keep a record of the intended final image and settings. If you also use a manifest or GitOps, update that source so a later apply does not restore an older version.' },
    ],
  },
  configuration: {
    sections: [
      { heading: 'Choose ConfigMap or Secret', body: 'Use a ConfigMap for non-confidential app settings and a Secret for sensitive values. A Pod can consume either as environment variables or as mounted files. Secret values are often shown as base64 in object data; base64 can be decoded and is not encryption. Limit Secret access with RBAC and enable encryption at rest where supported.' },
      { heading: 'Understand how updates reach a container', body: 'Changing a ConfigMap or Secret does not rewrite environment variables in a running container. A replacement container reads the new value. A mounted volume can receive an updated file after a delay, except for a subPath mount; the application may also need to read the file again. Restart or reload the app only when its update behavior requires it.' },
      { heading: 'Limit Secret exposure', body: 'Avoid putting real credentials in shell history, source control, or plain-text manifests that are broadly readable. RBAC controls which API identities can read Secret objects, and encryption at rest protects stored data when configured. Applications should handle credentials carefully in logs and process output. Rotate a credential if it may have been exposed; changing a Secret alone may not update a running environment variable.' },
    ],
  },
  autoscaling: {
    sections: [
      { heading: 'How an HPA chooses a replica count', body: 'A HorizontalPodAutoscaler repeatedly compares observed measurements with a target and changes the desired replica count of its workload. CPU utilization targets are based on CPU requests, so missing requests can make the calculation unavailable. The metrics API must also provide usable measurements. Check HPA conditions and current metrics before adjusting the target.' },
      { heading: 'More Pods do not mean more machines', body: 'An HPA can ask for more replicas within its minimum and maximum, but it does not create node capacity. New Pods still need to pass quota and scheduling checks, download their images, and become Ready. If they remain Pending, inspect events, resource requests, and available node space. Scaling also depends on the app being able to handle additional copies safely.' },
      { heading: 'Know what metric you are scaling on', body: 'Resource metrics such as CPU may come from metrics-server; custom or external metrics need their own API provider. Check the HPA’s current and target values, conditions, and events. If the metric is unknown, troubleshoot the metrics source before changing replica bounds. Choose a target that leaves time for new Pods to start and does not cause rapid, repeated scaling.' },
    ],
  },
  pods: {
    sections: [
      { heading: 'A Pod is the unit Kubernetes places', body: 'A Pod is one or more containers that Kubernetes places together on one node. Containers in the same Pod share its network identity and can communicate through localhost. They can share files when both mount the same volume. Most Pods contain one main app container; multiple containers make sense when they need to work closely together.' },
      { heading: 'Pods can be replaced', body: 'A Pod is not a durable machine. If it is removed or its node fails, a workload controller can create a replacement with a new identity and often a new IP address. Use a Deployment for replicated stateless apps, a StatefulSet when stable identity and storage are needed, and a Job for work that should finish. A Service gives clients a stable endpoint for replaceable Pods.' },
      { heading: 'Understand the Pod lifecycle', body: 'A Pod is scheduled to one node and stays associated with that node until it finishes, is deleted, is evicted, or the node fails. A container can restart inside the same Pod; that is not the same as replacing the Pod. Init containers run setup before app containers. Debugging containers can help inspect a running Pod, but should be used with the right permissions and care.' },
    ],
  },
  probes: {
    sections: [
      { heading: 'Three health checks answer different questions', body: 'A startup probe asks whether a slow-starting app has finished starting. While it has not succeeded, readiness and liveness checks are held back. A readiness probe asks whether the Pod should receive normal Service traffic. A liveness probe asks whether the container should be restarted after repeated failures.' },
      { heading: 'Set checks that match real app behavior', body: 'Probes can use HTTP, TCP, or a command. Choose a path or port that tests the condition you care about, and allow enough time for ordinary startup or temporary load. A readiness failure should remove an unhealthy Pod from traffic, not restart it. A liveness check that fails during normal slow work can cause repeated restarts and make an outage worse.' },
      { heading: 'Tune delays and thresholds together', body: 'periodSeconds controls how often a check runs; timeoutSeconds limits how long one attempt can take; failureThreshold sets how many failed checks trigger the result. Startup probes protect slow initialization, while initialDelaySeconds may delay checks without testing whether startup is complete. Ensure the probe endpoint does not depend on a downstream service whose outage should not restart every app replica.' },
    ],
  },
  statefulsets: {
    sections: [
      { heading: 'Stable identity and ordered Pods', body: 'A StatefulSet gives each Pod a stable ordinal name, such as database-0, and a stable identity across replacement. A headless Service can provide DNS names for the individual Pods. This helps applications where members need to find one another or keep a known identity; it does not turn a Pod into a backup or guarantee that the app behaves correctly.' },
      { heading: 'Claims outlive a Pod', body: 'A volumeClaimTemplate can create a separate PersistentVolumeClaim for each StatefulSet Pod. If a Pod is replaced, it can use the claim for the same ordinal again. Scaling down or deleting a StatefulSet does not always delete its claims. Check reclaim policies and data-retention needs before cleanup, and test recovery from a separate backup.' },
      { heading: 'Know the ordering guarantees', body: 'StatefulSets can create and remove Pods in an ordinal order, and readiness can affect when the next Pod is updated. This behavior helps clustered applications but can also make an update wait for one unhealthy member. A headless Service supports per-Pod DNS names; clients still need to handle startup, failover, and application-level data consistency.' },
    ],
  },
  'workload-controllers': {
    sections: [
      { heading: 'Choose a controller for the job', body: 'A DaemonSet runs a copy on each eligible node, often for node-level tools. A Job runs Pods until a task reaches its requested successful completions. A CronJob creates Jobs on a schedule. These controllers describe different intentions; check the resulting Pods and logs because creating a controller does not prove its work succeeded.' },
      { heading: 'Understand retries and schedules', body: 'A Job can retry failed Pods within its configured limits, and parallelism controls how many can run at once. A CronJob’s concurrency policy controls whether scheduled Jobs may overlap. Forbid skips a new run while the previous Job is still active; it does not queue every missed time forever. DaemonSet Pods still need resources and must be allowed on their nodes.' },
      { heading: 'Make tasks safe to repeat', body: 'A Job may retry after a container or node failure, so task code should handle being run more than once when possible. Check completions, backoff limits, active deadlines, and logs to understand its result. For a CronJob, choose a schedule and missed-run policy that fit the task. Avoid overlapping jobs that write to the same data unless the application supports it.' },
    ],
  },
  topology: {
    sections: [
      { heading: 'Spread across the failure you care about', body: 'A topology spread constraint counts matching Pods across groups such as hostnames or zones. A hostname key spreads across nodes; a zone key spreads across zones. maxSkew sets how uneven the counts may be. Choose labels and a topology key that match the failure you want to reduce, and check that nodes actually have the needed labels.' },
      { heading: 'Strict rules can leave Pods waiting', body: 'DoNotSchedule makes the spread requirement strict, so a Pod can stay Pending if no placement satisfies it. ScheduleAnyway treats the rule as a preference. Spreading reduces the chance that one node or zone failure removes every copy, but it cannot create extra capacity. A PodDisruptionBudget helps with some planned evictions, not sudden infrastructure failures.' },
      { heading: 'Plan for both planned and sudden failures', body: 'Topology spread affects where Pods are placed; a PodDisruptionBudget limits some voluntary disruptions such as a drain. They solve different problems. Neither can guarantee service during an outage if the app has too few copies or the remaining nodes lack capacity. Check the actual node labels, replica count, resource headroom, and PDB status before maintenance.' },
    ],
  },
  'resource-requests': {
    sections: [
      { heading: 'Requests affect placement', body: 'A CPU or memory request tells the scheduler how much capacity to account for when placing a Pod. The scheduler checks requests against a node’s available allocatable resources, not just current measured use. A Pod can therefore remain Pending even when a node looks quiet. Requests also help other systems, including CPU-based autoscaling, interpret resource use.' },
      { heading: 'Limits affect containers at runtime', body: 'A CPU limit can throttle a container so it receives less CPU time; it does not normally kill the process. Exceeding a memory limit can cause an out-of-memory kill. Requests and limits are per container, while the Pod contains all its containers. Choose values from observed app needs, leave room for bursts, and check events and metrics when behavior differs from expectations.' },
      { heading: 'Read units and QoS correctly', body: 'CPU values use cores, and 1000m equals one CPU core; memory values use byte-based units such as Mi and Gi. A node must have enough unallocated requested capacity for scheduling, even if current use appears low. The combination of requests and limits affects the Pod’s quality-of-service class and eviction behavior under pressure. Measure before tuning these values.' },
    ],
  },
  'limit-range': {
    sections: [
      { heading: 'Defaults and bounds apply to new objects', body: 'A LimitRange can set default CPU or memory requests and limits and can define minimum or maximum values for a container or Pod. The API applies defaults when a new object is admitted, then checks the result against the rules. Existing Pods are not rewritten when a LimitRange changes.' },
      { heading: 'Admission failure is not scheduling failure', body: 'If a requested value violates a LimitRange, the API rejects the Pod request and returns an error. No Pod is left waiting for a node. If creation succeeds but the Pod remains Pending, investigate scheduling instead. Use LimitRange for per-container or per-Pod rules and ResourceQuota for a shared namespace total. A quota can also reject Pods when the shared namespace budget is used up.' },
      { heading: 'Defaults can change the final request', body: 'A LimitRange can set a default request, a default limit, or both. If a limit is supplied without a request, Kubernetes can use the limit as the request unless a default request overrides it. This can affect scheduler placement and quota use. Inspect the admitted Pod YAML to see the values Kubernetes actually assigned, not only the manifest you wrote.' },
    ],
  },
  scheduling: {
    sections: [
      { heading: 'The scheduler filters, then chooses', body: 'The scheduler checks which nodes can run a Pod, using requests, node health, selectors, affinity, taints, volumes, and other rules. It then scores suitable nodes and chooses one. A nodeSelector is a direct label requirement; required affinity is also a rule, while preferred affinity is a hint. Events often name the checks that ruled nodes out.' },
      { heading: 'Tolerating a taint is not node selection', body: 'A taint can keep Pods away from a node. A matching toleration allows a Pod to use that node, but the scheduler still checks every other requirement. Likewise, a selector can narrow the choices but cannot create space. If no node fits, check requests, labels, taints, affinity, storage topology, and the Pod’s scheduling events.' },
      { heading: 'Hard rules and preferences behave differently', body: 'Required node rules remove non-matching nodes from consideration. Preferred rules add a score but still allow scheduling elsewhere. Inter-Pod affinity and anti-affinity use labels on other Pods to encourage or prevent co-location. Combine rules carefully: several individually reasonable requirements can leave no eligible node. Read FailedScheduling events to learn which checks failed.' },
    ],
  },
  'multiple-schedulers': {
    sections: [
      { heading: 'A Pod is watched by its named scheduler', body: 'A Pod’s spec.schedulerName says which scheduler should place it. If the field is empty, the default scheduler name is used. A second scheduler must be configured and running to watch the exact name requested by the Pod. Kubernetes does not automatically hand the Pod to the default scheduler when the named one is missing.' },
      { heading: 'Profiles are not separate scheduler processes', body: 'One kube-scheduler process can have multiple profiles, each with a scheduler name and plugin configuration. Separate scheduler processes need careful coordination, permissions, and leader-election settings. Before using a custom scheduler, consider whether node selectors, affinity, taints, or topology rules can solve the problem with less operational risk.' },
      { heading: 'A name alone does not create a scheduler', body: 'Setting schedulerName only marks which scheduler should bind the Pod to a node. It does not launch a scheduler or configure its plugins. If the named scheduler is absent, the Pod normally remains unscheduled without the default scheduler taking over. Check the Pod field, scheduler process configuration, permissions, and events before assuming the Pod is blocked by capacity.' },
    ],
  },
  'priority-classes': {
    sections: [
      { heading: 'Priority changes queue order', body: 'A PriorityClass gives Pods a named numeric priority. Higher-priority Pods are usually considered first, but still must fit on a node. PriorityClass objects are cluster-scoped. A Pod refers to one by priorityClassName; if the named class does not exist, the API rejects the Pod.' },
      { heading: 'Preemption has limits', body: 'With PreemptLowerPriority, a waiting Pod may remove lower-priority Pods if that makes a node suitable. The removed Pods receive time to stop. Preemption cannot help if the Pod still cannot fit, and a nominated node is not a guarantee. Never prevents a Pod from preempting others while keeping its queue priority. Use high priority sparingly because it can disrupt lower-priority apps.' },
      { heading: 'Priority is not a reservation', body: 'A PriorityClass does not reserve CPU, memory, or a node for future use. It influences scheduling order and, when allowed, can trigger preemption. The scheduler still checks requests, taints, selectors, affinity, and other constraints. Preempting a Pod can affect an application, so restrict who may assign high priorities and make sure disruption policies are understood.' },
    ],
  },
  traffic: {
    sections: [
      { heading: 'Follow a request one layer at a time', body: 'An outside request may pass through DNS, a load balancer or other entry point, an Ingress or Gateway controller, a route, a Service, and finally a Pod port. Not every cluster uses every layer. Each component has its own address, rules, and status, so check them in order instead of changing Pod IPs or restarting unrelated control-plane services.' },
      { heading: 'Separate name lookup from connectivity', body: 'DNS returning an address only proves that a name lookup worked. A route can be accepted while its backend is unhealthy. A Service can exist with no ready Pod endpoints. Compare the host and path, controller status, Service port and targetPort, endpoint addresses, Pod readiness, and app listener. A request from one client confirms only that tested network path.' },
      { heading: 'Account for each network hop', body: 'A load balancer may terminate TLS or forward it, a route may match a host and path, and the Service then selects a backend port. The exact chain depends on the controller and environment. Use the hostname and protocol expected by the listener, inspect route conditions, and test from a client with the correct network access. Avoid assuming that an internal test proves outside access.' },
    ],
  },
  'network-policy': {
    sections: [
      { heading: 'Policies select Pods and directions', body: 'A NetworkPolicy selects destination Pods in its namespace and can control incoming traffic, outgoing traffic, or both. Rules can name source or destination Pods, namespaces, IP ranges, and ports. A selected Pod becomes isolated in a direction only when a policy applies to that direction; policies do not automatically block everything in both directions.' },
      { heading: 'Allowed rules add together', body: 'When multiple policies select a Pod for one direction, their allowed connections are combined. For a Pod-to-Pod connection, the sender’s egress rules and the receiver’s ingress rules must both allow it if both sides are isolated. A network plugin must enforce the policies; creating the API object alone may have no effect. Remember to allow DNS when restricting outgoing traffic.' },
      { heading: 'Read selectors and rule logic carefully', body: 'A policy’s podSelector chooses the Pods it protects. Within a rule, peer and port conditions must match together. A podSelector by itself refers to Pods in the policy’s namespace; combining it with a namespaceSelector narrows the peers to matching Pods in matching namespaces. Small YAML indentation changes can turn one combined condition into two alternatives.' },
    ],
  },
  services: {
    sections: [
      { heading: 'A Service connects changing Pods to a steady name', body: 'Pods can be replaced and their IP addresses can change. A selector-based Service finds Pods with matching labels and publishes their addresses through EndpointSlices. Ready endpoints normally receive traffic. The Service’s port is the client-facing port; targetPort is where the app listens in the Pod. These numbers can differ.' },
      { heading: 'Diagnose an empty or failing Service', body: 'First compare the Service selector with the actual Pod labels. Then check Pod readiness, EndpointSlices, Service port and targetPort, and whether the app listens on that port. A Service without a selector can point to manually managed endpoints, so do not expect Kubernetes to discover its Pods automatically. DNS lookup and network reachability are separate checks.' },
      { heading: 'Understand the Service ports', body: 'A client connects to the Service port; Kubernetes forwards to the targetPort on a selected Pod. targetPort can be a number or a named container port. Protocol and port names matter when a Service has multiple ports. EndpointSlices show backend addresses and conditions, but they are API data used by the network implementation, not a hop through which each packet travels.' },
    ],
  },
  'service-types': {
    sections: [
      { heading: 'Choose how clients enter', body: 'ClusterIP gives a Service an address for use inside the cluster. NodePort opens a port on each node, subject to routing and firewall rules. LoadBalancer asks an implementation, often a cloud integration, to create an outside load balancer. A cluster without that implementation may leave the external address pending.' },
      { heading: 'A Service type does not fix a bad backend', body: 'All these Service types still depend on the Service selecting the intended Pods and having usable endpoints and ports. Check EndpointSlices and readiness before changing the exposure type. NodePort reachability depends on node networking. LoadBalancer behavior and cost depend on the provider. Do not assume a public address exists just because the Service object was accepted.' },
      { heading: 'Know where the address works', body: 'ClusterIP is intended for cluster-internal clients. NodePort exposes a port on node addresses, but firewalls and routing can still block it. LoadBalancer depends on an external integration that provisions and maintains an address. Check the Service status and your environment’s network path. Use only a practice environment for tests that may create paid cloud resources.' },
    ],
  },
  gateway: {
    sections: [
      { heading: 'Rules need an implementation', body: 'Gateway API resources separate the infrastructure entry point from the application route. A GatewayClass identifies a controller, a Gateway describes listeners, and an HTTPRoute describes host, path, and backend rules. Ingress provides another way to describe HTTP routing. Neither set of API objects forwards traffic without a compatible controller.' },
      { heading: 'Check attachment, references, and the backend', body: 'Look at Gateway and route status conditions to see whether the controller accepted the resources and resolved references such as the backend Service. Check namespace rules for route attachment, listener ports and TLS secrets, then verify the Service and its ready endpoints. Creating a route is not proof that traffic can reach the app.' },
      { heading: 'Separate platform and app ownership', body: 'Platform administrators often manage GatewayClass and shared Gateways, while application teams create routes. A route can attach only when its parent reference and allowed namespace rules permit it. TLS certificates must be available in the namespace and format expected by the controller. Check controller-specific support before relying on a feature that exists in the API.' },
    ],
  },
  dns: {
    sections: [
      { heading: 'How a Service name is resolved', body: 'Cluster DNS lets Pods find Services by name. A short name usually searches the Pod’s own namespace. A name with the namespace can identify a Service in another namespace; a full name also includes the cluster’s DNS suffix. A normal Service name resolves to its ClusterIP. A headless Service can return Pod addresses instead.' },
      { heading: 'Check lookup and app health separately', body: 'From a Pod, inspect /etc/resolv.conf and use a lookup tool to test the name. Then check the Service, EndpointSlices, DNS Pods, and relevant logs. A name can resolve even when there are no ready backend Pods. Conversely, broken DNS does not prove that direct IP connectivity is broken. CoreDNS labels and configuration can vary by cluster.' },
      { heading: 'Use the right name for the namespace', body: 'A short Service name is convenient from the same namespace. From another namespace, include the Service namespace, and use the full service.namespace.svc.cluster-domain form when search paths should not be assumed. The cluster domain is configurable, so do not hard-code cluster.local without checking. Headless Services return endpoint addresses instead of one ClusterIP.' },
    ],
  },
  provisioning: {
    sections: [
      { heading: 'Dynamic provisioning makes a volume for a claim', body: 'A StorageClass describes how a CSI provisioner should create storage. A PersistentVolumeClaim names a class and requests size and access modes. If the driver and its storage system are available, Kubernetes can create a matching volume for the claim. A StorageClass does not install the CSI driver or guarantee that the provider can fulfill every request.' },
      { heading: 'Check timing and deletion behavior', body: 'WaitForFirstConsumer delays provisioning or binding until a Pod helps Kubernetes choose a suitable location. This can prevent a volume from being created in a zone where the Pod cannot run. The reclaim policy controls what happens to backing storage after the claim is released. Check the policy and backups before deleting anything; Delete may erase external data.' },
      { heading: 'Know the parts behind a StorageClass', body: 'A CSI controller can create or delete storage through a provider API, while a node plugin handles operations needed on the machine that runs the Pod. A missing controller can leave claims waiting; a missing node plugin can cause mount failures after binding. Check CSI Pods, driver registration, StorageClass parameters, and claim events to identify which stage failed.' },
    ],
  },
  storage: {
    sections: [
      { heading: 'Claims request storage; volumes provide it', body: 'A PersistentVolumeClaim describes what an app requests, such as capacity, access mode, and storage class. A PersistentVolume represents storage available to the cluster. Kubernetes binds a suitable volume to the claim. A Pod then references the claim and the node’s storage driver mounts it into a container.' },
      { heading: 'Bound does not mean mounted or backed up', body: 'A claim can be Bound while a Pod still cannot mount or read the volume. Check Pod events, node placement, CSI driver health, and file permissions. Access modes describe how the storage can be mounted; they are not general file locks. Reclaim policy affects cleanup after claim deletion, and neither a persistent volume nor a StatefulSet replaces a backup.' },
      { heading: 'Understand access mode limits', body: 'ReadWriteOnce generally means read-write attachment from one node, not necessarily one Pod. ReadWriteMany allows multiple nodes to mount read-write only when the storage supports it. ReadWriteOncePod is more restrictive and has CSI requirements. The actual storage backend determines what sharing and failure behavior are possible, so test the needed mode with the real driver.' },
    ],
  },
  'volume-binding': {
    sections: [
      { heading: 'Binding must match the request', body: 'A claim can bind only to a volume that is available and matches its size, storage class, and access-mode requirements. A claim can name a particular volume, but that does not bypass the matching checks. If no volume fits, the claim remains Pending while Kubernetes waits for a suitable one or for a provisioner to create it.' },
      { heading: 'Placement and storage location are connected', body: 'Some storage is tied to a node or zone. WaitForFirstConsumer delays binding until a Pod’s scheduling needs are known, helping Kubernetes choose compatible storage and compute placement. When a claim waits, inspect the claim and Pod events, StorageClass binding mode, volume topology, capacity, and provisioner status rather than treating every Pending claim as a storage outage.' },
      { heading: 'Static and dynamic volumes bind differently', body: 'A static PersistentVolume already exists and must match the claim’s class, capacity, and access mode. Dynamic provisioning asks a StorageClass driver to create a new volume. An explicitly empty storageClassName can prevent default dynamic provisioning. Use events to tell whether Kubernetes is searching for a matching PV, waiting for a consumer, or waiting on the storage provider.' },
    ],
  },
  'cluster-troubleshooting': {
    sections: [
      { heading: 'First decide how much is affected', body: 'Check whether the issue affects one Pod, one node, several nodes, or access to the whole API. Verify the current context and credentials. If the API works, inspect node conditions, events, system Pods, and resource pressure. A NotReady node is a symptom; it can result from network, runtime, disk, memory, or kubelet problems.' },
      { heading: 'If the API is down, use host-level evidence', body: 'kubectl depends on the API server, so it may not be available during a control-plane outage. Use authorized access to inspect kubelet and runtime services, static Pod manifests, API server logs, and etcd health. Keep evidence and follow the cluster’s recovery runbook. Do not restart multiple control-plane or etcd members without understanding quorum and dependencies.' },
      { heading: 'Change one thing, then verify', body: 'Record timestamps and recent changes so symptoms can be connected to an event. Check dependencies before restarting a service: the API server may depend on etcd, and static Pods may be managed by kubelet. After a repair, verify node conditions, control-plane health, system workloads, and application access. If the first symptom remains, continue following the evidence rather than declaring recovery.' },
    ],
  },
  'workload-troubleshooting': {
    sections: [
      { heading: 'Collect evidence before changing settings', body: 'Start with Pod phase, Ready conditions, restart count, container waiting or termination reason, node, and recent events. Then read current container logs. If a container restarted, --previous can show logs from its last instance when those logs still exist. Check the owning Deployment or Job too; it may be creating replacement Pods with the same bad settings.' },
      { heading: 'Connect the symptom to its cause', body: 'Image pull errors point to image names, registry access, or credentials. Failed probes point to app health paths, ports, and timing. Pending Pods point to scheduling, quota, or storage. Resource metrics can show high CPU or memory, but missing metrics are not zero use. Make one evidence-based change, then verify both the Kubernetes status and the app’s actual response.' },
      { heading: 'Use container state and exit clues', body: 'CrashLoopBackOff is a delay between repeated container restarts, not the underlying cause. Check the termination reason, exit code, events, and previous logs. OOMKilled points toward memory limits or node pressure; ImagePullBackOff points toward image retrieval. A rollout can be complete while an app still returns errors, so test the user-facing behavior too.' },
    ],
  },
  jsonpath: {
    sections: [
      { heading: 'Read fields from API results', body: 'kubectl JSONPath formats objects returned by a command; it does not edit the cluster. Start by asking kubectl for the resource and namespace you need. Then follow field names such as .metadata.name or .spec.nodeName. Lists use .items, and a wildcard can select a field from every item.' },
      { heading: 'Filter and format carefully', body: 'A predicate checks each list item, for example keeping only Pods whose status.phase is Running. range and end can print a row for each match; quoted tab and newline values make columns easier to read. Shells handle quotes differently, and kubectl JSONPath is not a full implementation of every JSONPath feature. Compare unfamiliar output with normal kubectl output.' },
      { heading: 'Build the query step by step', body: 'Start with kubectl get and confirm the resource list is the one you expect. Select one known field, then add a list wildcard or filter only after the simple query works. Empty output may mean no matching object, a wrong field path, or a namespace mismatch. Use -o yaml to inspect the actual field names, and use a shell-safe quoting style for your terminal.' },
    ],
  },
  rbac: {
    sections: [
      { heading: 'Rules describe permission; bindings grant it', body: 'Authentication identifies who made a request. Authorization decides whether that identity may perform the requested action. An RBAC Role or ClusterRole lists allowed verbs on API resources. A RoleBinding connects a role to users, groups, or ServiceAccounts. A RoleBinding grants those permissions only in its namespace, even when it refers to a ClusterRole.' },
      { heading: 'Use the smallest useful scope', body: 'A ClusterRoleBinding grants its ClusterRole across the cluster and can expose cluster-scoped resources or namespaced resources in every namespace. Permissions add together; RBAC rules do not provide deny entries. Check the identity, namespace, resource, and verb when access differs from expectations. kubectl auth can-i helps test a request, but the caller also needs permission to impersonate another identity.' },
      { heading: 'Match API groups, resources, and verbs', body: 'An RBAC rule names an API group, resource, and verb. Core resources such as Pods use an empty API group; Deployments use apps. Subresources such as pods/log or deployments/scale may need their own rule. Use get, list, and watch for reading, and grant write or delete verbs only when required. Test the exact request and namespace instead of granting broad admin access.' },
    ],
  },
  security: {
    sections: [
      { heading: 'Apply security in layers', body: 'Pod security settings control parts of how containers run, such as user ID, Linux capabilities, privilege escalation, seccomp, and writable filesystems. Namespace labels can select Pod Security Admission levels. These controls do not replace safe images, RBAC, network restrictions, or careful Secret handling. A request can be refused before a Pod is created if it breaks an admission rule.' },
      { heading: 'Verify the effective result', body: 'Inspect the namespace labels, the Pod’s securityContext, and the exact API error if creation is rejected. If the Pod starts, check its process identity and container status. Runtime and image requirements can affect whether a restricted Pod works. Test stricter settings in a disposable namespace first, and do not weaken controls just to make an example run.' },
      { heading: 'Understand the security context fields', body: 'runAsNonRoot and runAsUser set the process identity; allowPrivilegeEscalation controls whether a process may gain more privilege; capabilities can be dropped; readOnlyRootFilesystem blocks writes to the container’s root filesystem. seccompProfile filters system calls. A container may need a writable volume for temporary files, so test the app’s real needs instead of removing safeguards without review.' },
    ],
  },
}
