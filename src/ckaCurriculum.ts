// Based on the Linux Foundation's published CKA domains and competencies.
export const ckaCurriculum = [
  { title: 'Cluster architecture, installation & configuration', weight: 25, skills: [
    { title: 'Manage API access with RBAC', topics: ['rbac'] },
    { title: 'Prepare machines for a cluster', topics: ['kubeadm', 'cluster-extensions'] },
    { title: 'Create and manage clusters with kubeadm', topics: ['kubeadm', 'static-pods'] },
    { title: 'Maintain and upgrade clusters', topics: ['cluster-lifecycle', 'kubeadm-upgrade', 'etcd-recovery'] },
    { title: 'Plan a highly available control plane', topics: ['cluster-lifecycle', 'architecture'] },
    { title: 'Install components with Helm and Kustomize', topics: ['helm-kustomize'] },
    { title: 'Understand CRI, CNI and CSI interfaces', topics: ['cluster-extensions'] },
    { title: 'Work with custom resources and operators', topics: ['operators'] },
  ] },
  { title: 'Workloads & scheduling', weight: 15, skills: [
    { title: 'Deploy applications and roll updates back', topics: ['deployments', 'rollouts'] },
    { title: 'Configure apps with ConfigMaps and Secrets', topics: ['configuration'] },
    { title: 'Configure workload autoscaling', topics: ['autoscaling'] },
    { title: 'Build reliable, self-healing workloads', topics: ['pods', 'probes', 'deployments', 'statefulsets', 'workload-controllers', 'topology'] },
    { title: 'Control Pod admission and scheduling', topics: ['resource-requests', 'limit-range', 'resource-quota', 'scheduling', 'multiple-schedulers', 'priority-classes'] },
  ] },
  { title: 'Services & networking', weight: 20, skills: [
    { title: 'Understand Pod-to-Pod connectivity', topics: ['cluster-extensions', 'traffic'] },
    { title: 'Define and enforce network policies', topics: ['network-policy'] },
    { title: 'Use Service types and endpoints', topics: ['services', 'service-types'] },
    { title: 'Route incoming traffic with Gateway API', topics: ['gateway'] },
    { title: 'Use Ingress resources and controllers', topics: ['gateway', 'traffic'] },
    { title: 'Understand and use CoreDNS', topics: ['dns'] },
  ] },
  { title: 'Storage', weight: 10, skills: [
    { title: 'Use StorageClasses and dynamic provisioning', topics: ['provisioning'] },
    { title: 'Choose volume types, access modes and reclaim policies', topics: ['storage', 'volume-binding', 'provisioning'] },
    { title: 'Manage PersistentVolumes and PersistentVolumeClaims', topics: ['storage', 'volume-binding', 'provisioning'] },
  ] },
  { title: 'Troubleshooting', weight: 30, skills: [
    { title: 'Troubleshoot clusters and nodes', topics: ['cluster-troubleshooting', 'cluster-lifecycle'] },
    { title: 'Troubleshoot cluster components', topics: ['cluster-troubleshooting', 'static-pods', 'architecture'] },
    { title: 'Monitor cluster and application resource use', topics: ['workload-troubleshooting', 'resource-requests'] },
    { title: 'Inspect container output and logs', topics: ['workload-troubleshooting'] },
    { title: 'Query Kubernetes resources with JSONPath', topics: ['jsonpath'] },
    { title: 'Troubleshoot Services and networking', topics: ['service-types', 'dns', 'network-policy', 'gateway', 'cluster-troubleshooting'] },
  ] },
]
