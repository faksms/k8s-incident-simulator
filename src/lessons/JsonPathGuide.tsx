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
    explanation: 'Shows the name field for every Pod.',
  },
  running: {
    label: 'Running Pod names',
    expression: '{range .items[?(@.status.phase=="Running")]}{.metadata.name}{"\\n"}{end}',
    result: pods.filter(pod => pod.phase === 'Running').map(pod => pod.name),
    explanation: 'Keeps Pods whose status is Running, then shows their names.',
  },
  nodes: {
    label: 'Pod names and nodes',
    expression: '{range .items[*]}{.metadata.name}{"\\t"}{.spec.nodeName}{"\\n"}{end}',
    result: pods.map(pod => `${pod.name}\t${pod.node}`),
    explanation: 'Prints each Pod name and its node. A Pending Pod may not have a node yet.',
  },
} as const

type Query = keyof typeof queries

export default function JsonPathGuide() {
  const [query, setQuery] = useState<Query>('names')
  const selected = queries[query]

  return <div className="concept-lab">
    <div className="lab-heading"><div><small>INTERACTIVE LAB · JSONPATH</small><h2>Find the fields you need</h2></div><FileCode2 size={23}/></div>
    <p className="lab-intro">Choose a query to see how JSONPath picks information from Pods or filters the list. This example uses pretend Pod data.</p>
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
    <p className="lab-source">This is a simple example, not a live cluster, and it does not change anything. Quotes can work differently in different command windows. kubectl JSONPath does not support regular expressions. <a href="https://kubernetes.io/docs/reference/kubectl/jsonpath/" target="_blank" rel="noreferrer">Read the kubectl JSONPath guide</a>.</p>
  </div>
}
