import { courseChapters, flattenTopics } from './courseCatalog'

export type LearningPath = {
  id: string
  title: string
  description: string
  career: string
  topics: { id: string; title: string }[]
}

export const learningPaths: LearningPath[] = [
  {
    id: 'beginner', title: 'Kubernetes beginner',
    description: 'Learn the basic parts of a cluster and how an app receives traffic.',
    career: 'Start here if you are new. These basics support every Kubernetes role.',
    topics: [
      { id: 'architecture', title: 'Cluster architecture' },
      { id: 'pods', title: 'Pods and containers' },
      { id: 'deployments', title: 'Deployments' },
      { id: 'services', title: 'Services and endpoints' },
    ],
  },
  {
    id: 'operator', title: 'Kubernetes operator',
    description: 'Learn how to manage access, networking, data, and resources.',
    career: 'A next step toward running and maintaining clusters as a platform or Kubernetes engineer.',
    topics: [
      { id: 'namespaces', title: 'Namespaces' },
      { id: 'dns', title: 'Service discovery and DNS' },
      { id: 'storage', title: 'Storage' },
      { id: 'rbac', title: 'RBAC' },
      { id: 'resource-requests', title: 'Resource requests and limits' },
    ],
  },
  {
    id: 'responder', title: 'Incident responder',
    description: 'Learn how to spot and investigate common app and traffic problems.',
    career: 'Build skills used by support engineers, SREs, and people on call.',
    topics: [
      { id: 'pods', title: 'Pods and containers' },
      { id: 'probes', title: 'Health probes' },
      { id: 'resource-requests', title: 'Resource requests and limits' },
      { id: 'services', title: 'Services and endpoints' },
      { id: 'traffic', title: 'Application traffic' },
    ],
  },
  {
    id: 'cka', title: 'CKA study path',
    description: 'Follow every course topic in chapter order, using the same lessons and checks as the other learning paths.',
    career: 'Use this as an introduction to administrator skills, then practice on a real cluster for the exam.',
    topics: [
      { id: 'architecture', title: 'Cluster architecture' },
      { id: 'getting-started', title: 'Getting started with a cluster' },
      { id: 'terminology', title: 'Kubernetes terminology' },
      { id: 'api', title: 'The Kubernetes API' },
      { id: 'namespaces', title: 'Namespaces and isolation' },
      { id: 'resource-quota', title: 'Namespace resource quotas' },
      { id: 'kubeadm', title: 'Cluster bootstrap' },
      { id: 'cluster-lifecycle', title: 'Cluster upgrades and availability' },
      { id: 'cluster-extensions', title: 'Runtime, network and storage interfaces' },
      { id: 'helm-kustomize', title: 'Helm and Kustomize' },
      { id: 'operators', title: 'Custom resources and operators' },
      { id: 'pods', title: 'Pods and containers' },
      { id: 'probes', title: 'Startup, readiness and liveness probes' },
      { id: 'resource-requests', title: 'Pod resource requests and limits' },
      { id: 'deployments', title: 'Deployments and reconciliation' },
      { id: 'topology', title: 'Resilience across failure domains' },
      { id: 'statefulsets', title: 'StatefulSets and identity' },
      { id: 'scheduling', title: 'Scheduling and affinity' },
      { id: 'priority-classes', title: 'Priority classes and preemption' },
      { id: 'autoscaling', title: 'Autoscaling' },
      { id: 'rollouts', title: 'Rollouts and rollbacks' },
      { id: 'services', title: 'Services and ready endpoints' },
      { id: 'dns', title: 'Service discovery and DNS' },
      { id: 'traffic', title: 'Application traffic' },
      { id: 'service-types', title: 'Service types and endpoints' },
      { id: 'network-policy', title: 'NetworkPolicy' },
      { id: 'gateway', title: 'Gateway and Ingress' },
      { id: 'storage', title: 'Persistent storage' },
      { id: 'provisioning', title: 'Storage provisioning' },
      { id: 'configuration', title: 'ConfigMaps and Secrets' },
      { id: 'rbac', title: 'API access and RBAC' },
      { id: 'security', title: 'Threat modeling and production security' },
      { id: 'cluster-troubleshooting', title: 'Cluster troubleshooting' },
      { id: 'workload-troubleshooting', title: 'Workload troubleshooting' },
    ],
  },
]

export const serviceLabProgressId = 'practice:service-lab'
export function incidentProgressId(index: number) { return `incident:${index}` }

export function pathChapters(path: LearningPath) {
  return courseChapters.map(chapter => {
    const ids = new Set(flattenTopics(chapter.topics))
    return { id: chapter.id, title: chapter.title, topics: path.topics.filter(topic => ids.has(topic.id)) }
  }).filter(chapter => chapter.topics.length > 0)
}

export function nextPathTopic(path: LearningPath, passed: Set<string>) {
  const topics = pathChapters(path).flatMap(chapter => chapter.topics)
  return topics.find(topic => !passed.has(topic.id)) ?? topics[0]
}

export function weeklyIncidentIndex(date: Date, count: number) {
  if (!Number.isInteger(count) || count <= 0 || !Number.isFinite(date.getTime())) {
    throw new Error('A valid date and a positive incident count are required')
  }
  const mondayEpoch = Date.UTC(1970, 0, 5)
  const week = Math.floor((date.getTime() - mondayEpoch) / (7 * 24 * 60 * 60 * 1000))
  return ((week % count) + count) % count
}
