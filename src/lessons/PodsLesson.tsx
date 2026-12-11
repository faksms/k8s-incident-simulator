import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Boxes, Container, HardDrive, Network, PackageCheck, Route } from 'lucide-react'
import LessonCoach from './LessonCoach'
import StepSequenceControls from './StepSequenceControls'
import './PodsLesson.css'
import './ModuleDiagramPolish.css'

type ContainerType = 'init' | 'sidecar' | 'ambassador'
const containerTypes: ContainerType[] = ['init', 'sidecar', 'ambassador']
export function hasCompletedPodExploration(extras: Record<ContainerType, boolean>, inspected: Record<ContainerType, boolean>) {
  return containerTypes.every(type => extras[type] && inspected[type])
}
const initSteps = [
  'The application waits while the Pod initializes.',
  'The init container runs its setup.',
  'Setup completes successfully.',
  'The application container starts.',
]

export default function PodsLesson({onSelect}:{onSelect:(name:string)=>void}) {
  const [extras,setExtras]=useState<Record<ContainerType,boolean>>({init:false,sidecar:false,ambassador:false})
  const [inspected,setInspected]=useState<Record<ContainerType,boolean>>({init:false,sidecar:false,ambassador:false})
  const [step,setStep]=useState(0)
  const [playing,setPlaying]=useState(false)
  const reducedMotion=useReducedMotion()
  useEffect(()=>{
    if(!playing || step>=initSteps.length-1) return
    const timer=window.setTimeout(()=>setStep(value=>value+1),2800)
    return ()=>window.clearTimeout(timer)
  },[playing,step])
  useEffect(()=>{if(step===initSteps.length-1)setPlaying(false)},[step])
  const toggle=(type:ContainerType)=>{
    if(type==='init'){
      setStep(0)
      setPlaying(!extras.init && !reducedMotion)
    }
    setExtras(current=>({...current,[type]:!current[type]}))
  }
  const inspect=(type:ContainerType,name:string)=>{
    setInspected(current=>({...current,[type]:true}))
    onSelect(name)
  }
  const complete=hasCompletedPodExploration(extras,inspected)
  const appRunning=!extras.init || step===3

  return <div className="pods-scene">
    <div className="scene-label-row"><span>NODE 01 · 10.0.4.12</span><span className="healthy-label">● NODE HEALTHY</span></div>
    <div className="pod-node-boundary"><div className="pod-node-title">WORKER NODE <span>kubelet · container runtime · CNI</span></div>
      <div className="pod-runtime"><div className="pod-boundary-card"><div className="pod-boundary-title"><Boxes size={16}/> POD sandbox <span>10.244.1.8</span></div>
        <div className="pod-container-row">
          <button className={`pod-container app-container ${!appRunning?'pod-waiting':''}`} onClick={()=>onSelect('Application container')}><Container/><b>web-app</b><small>port 8080</small><i>{appRunning?'RUNNING':'WAITING'}</i></button>
          <AnimatePresence>
            {extras.init&&<motion.button key="init" className={`pod-container init-container ${step===1?'pod-init-active':''}`} initial={reducedMotion?false:{opacity:0}} animate={{opacity:1}} exit={reducedMotion?undefined:{opacity:0}} onClick={()=>inspect('init','Init container')}><PackageCheck/><b>migrate-db</b><small>ordinary init</small><i>{step===0?'WAITING':step===1?'RUNNING':'COMPLETED'}</i></motion.button>}
            {extras.sidecar&&<motion.button key="sidecar" className="pod-container sidecar-container" initial={reducedMotion?false:{opacity:0}} animate={{opacity:1}} exit={reducedMotion?undefined:{opacity:0}} onClick={()=>inspect('sidecar','Sidecar container')}><Network/><b>log-agent</b><small>helper container</small><i>{appRunning?'RUNNING':'WAITING'}</i></motion.button>}
            {extras.ambassador&&<motion.button key="ambassador" className="pod-container ambassador-container" initial={reducedMotion?false:{opacity:0}} animate={{opacity:1}} exit={reducedMotion?undefined:{opacity:0}} onClick={()=>inspect('ambassador','Ambassador container')}><Route/><b>api-proxy</b><small>egress proxy</small><i>{appRunning?'RUNNING':'WAITING'}</i></motion.button>}
          </AnimatePresence>
        </div>
        <p className="pod-explainer">A Pod is a group of containers that Kubernetes places together on one node. They share one IP address and can talk to each other using <code>localhost</code>.</p>
        <div className="pod-shared-row"><button onClick={()=>onSelect('Shared network namespace')}><Network size={14}/> Shared network · localhost</button><button onClick={()=>onSelect('Shared volume')}><HardDrive size={14}/> Shared mounted volume</button></div>
        <p className="pod-explainer" aria-live="polite">{appRunning ? 'The app container is running. Add a helper below to see where it fits.' : 'The app is waiting for the init container to finish its setup.'}</p>
        {extras.init&&<div className="pod-init-sequence"><p aria-live="polite"><b>{step+1} / {initSteps.length}</b> {initSteps[step]}</p><StepSequenceControls active={step} total={initSteps.length} playing={playing} onPrevious={()=>{setPlaying(false);setStep(value=>Math.max(0,value-1))}} onNext={()=>{setPlaying(false);setStep(value=>Math.min(initSteps.length-1,value+1))}} onToggle={()=>{if(step===initSteps.length-1)setStep(0);setPlaying(value=>!value)}} onReset={()=>{setPlaying(false);setStep(0)}} compact/></div>}
        <div className="pod-actions">
          <button aria-pressed={extras.init} className={extras.init?'action-active':''} onClick={()=>toggle('init')}>{extras.init?'Remove':'Add'} init container</button>
          <button aria-pressed={extras.sidecar} className={extras.sidecar?'action-active':''} onClick={()=>toggle('sidecar')}>{extras.sidecar?'Remove':'Add'} sidecar</button>
          <button aria-pressed={extras.ambassador} className={extras.ambassador?'action-active':''} onClick={()=>toggle('ambassador')}>{extras.ambassador?'Remove':'Add'} ambassador</button>
          <button onClick={()=>{setExtras({init:false,sidecar:false,ambassador:false});setInspected({init:false,sidecar:false,ambassador:false});setPlaying(false);setStep(0)}}>Reset Pod example</button>
        </div>
        <LessonCoach task="Add an init container, a sidecar, and an ambassador. Select each one to learn what it does." hint="An init container finishes setup first. A sidecar helps the app while it runs. An ambassador helps the app connect to other services." complete={complete} success="You explored three kinds of helpers inside one Pod."/>
      </div></div>
    </div>
  </div>
}
