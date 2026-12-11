import { useState } from 'react'
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import LessonCoach from './LessonCoach'
import './ConceptLabs.css'
import './MultipleSchedulersLab.css'

type SchedulerChoice = 'default' | 'team'

export function schedulerOutcome(choice: SchedulerChoice, teamAvailable: boolean) {
  const name = choice === 'default' ? 'default-scheduler' : 'team-scheduler'
  const bound = choice === 'default' || teamAvailable
  const node = bound ? choice === 'default' ? 'worker-a' : 'worker-b' : null
  return { name, bound, node }
}

export default function MultipleSchedulersLab() {
  const reducedMotion = Boolean(useReducedMotion())
  const [choice, setChoice] = useState<SchedulerChoice>('default')
  const [teamAvailable, setTeamAvailable] = useState(false)
  const [sawWaiting, setSawWaiting] = useState(false)
  const outcome = schedulerOutcome(choice, teamAvailable)

  function choose(next: SchedulerChoice) {
    setChoice(next)
    if (next === 'team' && !teamAvailable) setSawWaiting(true)
  }
  function setAvailability(available: boolean) {
    setTeamAvailable(available)
    if (!available && choice === 'team') setSawWaiting(true)
  }
  function reset() {
    setChoice('default')
    setTeamAvailable(false)
    setSawWaiting(false)
  }
  const pod = <motion.div className="multi-scheduler-pod" layout={!reducedMotion} layoutId={reducedMotion ? undefined : 'multiple-schedulers-pod'} transition={{ duration: .55 }}>
    <b>checkout-pod</b><small>{outcome.node ? `Bound to ${outcome.node}` : 'Waiting for team-scheduler'}</small>
  </motion.div>

  return <div className="concept-lab">
    <div className="lab-heading"><div><small>INTERACTIVE EXAMPLE · MULTIPLE SCHEDULERS</small><h2>Who schedules this Pod?</h2></div></div>
    <section className="multi-scheduler-why" aria-labelledby="scheduler-why-title">
      <h3 id="scheduler-why-title">Why use more than one scheduler?</h3>
      <p>Different workloads may need different ways to choose between suitable nodes. For example, a team may want its Pods packed onto busier nodes, leaving more room on another node for a larger Pod. Other workloads can keep using the default scheduler.</p>
      <p>The default scheduler already supports many placement rules. Try those first; a separate scheduler adds work to operate and troubleshoot. Different scheduler profiles in one kube-scheduler process are another option.</p>
    </section>
    <p className="lab-intro">Both nodes have room for checkout-pod. In this example, the default scheduler prefers the less-full node; team-scheduler is configured to prefer the more-full node. Select each scheduler and compare the choice.</p>
    <div className="lab-controls">
      <fieldset><legend>POD SCHEDULER</legend><div>
        <button type="button" aria-pressed={choice === 'default'} onClick={() => choose('default')}>Default</button>
        <button type="button" aria-pressed={choice === 'team'} onClick={() => choose('team')}>team-scheduler</button>
      </div></fieldset>
      <fieldset><legend>TEAM SCHEDULER</legend><div>
        <button type="button" aria-pressed={!teamAvailable} onClick={() => setAvailability(false)}>Stopped</button>
        <button type="button" aria-pressed={teamAvailable} onClick={() => setAvailability(true)}>Running</button>
      </div></fieldset>
    </div>
    <LayoutGroup id="multiple-schedulers">
      <div className="multi-scheduler-diagram" aria-label="Pod scheduling example">
        <div className="multi-scheduler-place"><b>Waiting Pod</b>{!outcome.bound && pod}</div>
        <div className="multi-scheduler-place"><b>Scheduler</b><small>default-scheduler · running</small><small>team-scheduler · {teamAvailable ? 'running' : 'stopped'}</small><small>Requested: {outcome.name}</small></div>
        <div className="multi-scheduler-place"><b>worker-a</b><small>{1 + (outcome.node === 'worker-a' ? 1 : 0)} of 4 example slots used</small>{outcome.node === 'worker-a' && pod}</div>
        <div className="multi-scheduler-place"><b>worker-b</b><small>{3 + (outcome.node === 'worker-b' ? 1 : 0)} of 4 example slots used</small>{outcome.node === 'worker-b' && pod}</div>
      </div>
    </LayoutGroup>
    <div className={`lab-result ${outcome.bound ? 'lab-result-good' : 'lab-result-warning'}`} role="status">
      <b>{outcome.bound ? `${outcome.name} binds checkout-pod to ${outcome.node}` : 'checkout-pod stays Pending'}</b>
      <p>{!outcome.bound ? 'No running scheduler handles team-scheduler. The default scheduler does not take over this Pod.' : choice === 'default' ? 'The example spreads the Pod to the less-full node, leaving two slots free there.' : 'The example packs the Pod onto worker-b, leaving three slots free on worker-a for a larger Pod.'}</p>
    </div>
    <div className="manifest-preview"><b>POD SPEC PREVIEW</b><pre><code>{`spec:\n${choice === 'team' ? '  schedulerName: team-scheduler\n' : '  # schedulerName omitted: defaults to default-scheduler\n'}  containers:\n  - name: web\n    image: nginx:1.27`}</code></pre></div>
    <div className="lab-actions"><button type="button" onClick={reset}>Reset example</button></div>
    <LessonCoach task="Choose team-scheduler while it is stopped, then start it." hint="Select team-scheduler, observe Pending, then select Running." complete={sawWaiting && choice === 'team' && teamAvailable} success="The Pod waited for its named scheduler, then the example scheduler bound it."/>
    <p className="lab-source">Simplified example: each shown Pod uses one slot, a larger Pod could need three slots, and both nodes fit checkout-pod. The default scheduler is healthy and team-scheduler has permission to bind. Preferences depend on configuration, resource requests, plugins and other rules. Separate schedulers need careful coordination to avoid conflicts. Each choice resets the example; real bound Pods do not move when you change this control. This does not change a cluster.</p>
  </div>
}
