import { useState } from 'react'
import { FileCode2 } from 'lucide-react'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'

const pods = [
  { name: 'api-7c9f6b8d7f-2kq4m', phase: 'Running', node: 'node-a' },
  { name: 'worker-6b8d9f4b65-mq2x7', phase: 'Running', node: 'node-b' },
  { name: 'queue-0', phase: 'Pending', node: '<none>' },
]

const queries = {
  names: {
    label: 'All Pod names',
    expression: '{.items[*].metadata.name}',
    result: pods.map(pod => pod.name),
    explanation: 'Selects the metadata.name field from every item.',
  },
  running: {
    label: 'Running Pod names',
    expression: '{range .items[?(@.status.phase=="Running")]}{.metadata.name}{"\\n"}{end}',
    result: pods.filter(pod => pod.phase === 'Running').map(pod => pod.name),
    explanation: 'Filters items by status.phase, then prints each matching metadata.name.',
  },
  nodes: {
    label: 'Pod names and nodes',
    expression: '{range .items[*]}{.metadata.name}{"\\t"}{.spec.nodeName}{"\\n"}{end}',
    result: pods.map(pod => `${pod.name}\t${pod.node}`),
    explanation: 'Uses range to print one name and node per item. A Pending Pod may have no nodeName.',
  },
} as const

type Query = keyof typeof queries

export default function JsonPathGuide() {
  const [query, setQuery] = useState<Query>('names')
  const selected = queries[query]

  return <div className="concept-lab">
    <div className="lab-heading"><div><small>INTERACTIVE LAB · JSONPATH</small><h2>Find the fields you need</h2></div><FileCode2 size={23}/></div>
    <p className="lab-intro">Choose a query to see how kubectl JSONPath selects fields or filters API objects. The example uses a small, simulated Pod list.</p>
    <div className="lab-controls">
      <fieldset><legend>JSONPATH QUERY</legend><div>{(Object.keys(queries) as Query[]).map(id => <button key={id} aria-pressed={query === id} onClick={() => setQuery(id)}>{queries[id].label}</button>)}</div></fieldset>
    </div>
    <div className="lab-result">
      <b>kubectl command</b>
      <p><code>kubectl get pods -n cka-practice -o=jsonpath='{selected.expression}'</code></p>
    </div>
    <div className="lab-result" role="status" aria-live="polite">
      <b>{selected.label}</b>
      <p>{selected.explanation}</p>
      <pre className="jsonpath-output">{selected.result.join('\n') || '(no matching items)'}</pre>
    </div>
    <LessonCoach task="Select Running Pod names and identify which entries are excluded." hint="The JSONPath predicate checks each item's status.phase before printing its name." complete={query === 'running'} success="Only the two Running Pods are included; the Pending Pod does not match the predicate."/>
    <p className="lab-source">This is a simplified, read-only example—not a live cluster. JSONPath expression quoting can vary by shell, and kubectl's JSONPath dialect does not support regular expressions. <a href="https://kubernetes.io/docs/reference/kubectl/jsonpath/" target="_blank" rel="noreferrer">Read the kubectl JSONPath guide</a>.</p>
  </div>
}
