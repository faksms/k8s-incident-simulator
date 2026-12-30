export type ImageBuildStage = 'source' | 'modified' | 'built' | 'pushed' | 'deployed'
export type ImageTag = 'latest' | '1.4.2'

export type ImageBuildState = {
  stage: ImageBuildStage
  nonRoot: boolean
  tag: ImageTag
}

export const initialImageBuild: ImageBuildState = { stage: 'source', nonRoot: false, tag: 'latest' }

export function setImageNonRoot(state: ImageBuildState, nonRoot: boolean): ImageBuildState {
  if (state.stage !== 'source' && state.stage !== 'modified') return state
  return { ...state, stage: 'modified', nonRoot }
}

export function setImageTag(state: ImageBuildState, tag: ImageTag): ImageBuildState {
  if (state.stage !== 'source' && state.stage !== 'modified') return state
  return { ...state, stage: 'modified', tag }
}

export function buildImage(state: ImageBuildState): ImageBuildState {
  if (!state.nonRoot || state.tag !== '1.4.2' || (state.stage !== 'source' && state.stage !== 'modified')) return state
  return { ...state, stage: 'built' }
}

export function pushImage(state: ImageBuildState): ImageBuildState {
  return state.stage === 'built' ? { ...state, stage: 'pushed' } : state
}

export function deployImage(state: ImageBuildState): ImageBuildState {
  return state.stage === 'pushed' ? { ...state, stage: 'deployed' } : state
}

export function resetImageBuild(): ImageBuildState {
  return { ...initialImageBuild }
}

export type DeliveryStrategy = 'blue-green' | 'canary'
export type CanaryWeight = number
export type DeliveryStrategyState = {
  strategy: DeliveryStrategy
  activeColor: 'blue' | 'green'
  visitedGreen: boolean
  canaryWeight: CanaryWeight
  canaryErrors: boolean
  rolledBack: boolean
}

export const initialDeliveryStrategy: DeliveryStrategyState = {
  strategy: 'blue-green', activeColor: 'blue', visitedGreen: false, canaryWeight: 0, canaryErrors: false, rolledBack: false,
}

export function selectDeliveryStrategy(state: DeliveryStrategyState, strategy: DeliveryStrategy): DeliveryStrategyState {
  return state.strategy === strategy ? state : { ...initialDeliveryStrategy, strategy }
}

export function switchBlueGreen(state: DeliveryStrategyState): DeliveryStrategyState {
  return state.strategy === 'blue-green'
    ? { ...state, activeColor: state.activeColor === 'blue' ? 'green' : 'blue', visitedGreen: state.visitedGreen || state.activeColor === 'blue' }
    : state
}

export function setCanaryErrors(state: DeliveryStrategyState, errors: boolean): DeliveryStrategyState {
  return state.strategy === 'canary' ? { ...state, canaryErrors: errors } : state
}

export function setCanaryWeight(state: DeliveryStrategyState, weight: CanaryWeight): DeliveryStrategyState {
  if (state.strategy !== 'canary' || !Number.isInteger(weight) || weight < 0 || weight > 100) return state
  if (weight < state.canaryWeight || (state.canaryErrors && weight > 0)) return state
  return { ...state, canaryWeight: weight, rolledBack: weight > 0 ? false : state.rolledBack }
}

export function rollbackCanary(state: DeliveryStrategyState): DeliveryStrategyState {
  if (state.strategy !== 'canary' || state.canaryWeight === 0) return state
  return { ...state, canaryWeight: 0, rolledBack: true }
}

export function canaryComplete(state: DeliveryStrategyState): boolean {
  return (state.canaryWeight === 100 && !state.canaryErrors) || (state.rolledBack && state.canaryWeight === 0)
}

export type CanaryFeedback = { severity: 'neutral' | 'good' | 'warning'; title: string; message: string }

export function canaryFeedback(state: DeliveryStrategyState): CanaryFeedback {
  if (state.canaryErrors) {
    if (state.rolledBack && state.canaryWeight === 0) {
      return { severity: 'warning', title: 'Canary rolled back to zero weight', message: 'Elevated error signals remain. Investigate before retrying, keep the stable backend available, and do not promote until checks are healthy.' }
    }
    if (state.canaryWeight === 0) {
      return { severity: 'warning', title: 'Elevated error signal: keep canary out of traffic', message: 'No traffic is assigned to the canary. Investigate the errors and keep the stable backend available before increasing its weight.' }
    }
    return { severity: 'warning', title: 'Elevated error signal: stop and roll back', message: 'Do not promote. Return the canary weight to zero, investigate, and keep the stable backend available.' }
  }
  if (state.rolledBack && state.canaryWeight === 0) {
    return { severity: 'neutral', title: 'Canary remains at zero weight after rollback', message: 'Signals are healthy, but no traffic is assigned to the canary. The rollback stays complete; begin a new canary attempt to resume promotion, or reset this scenario.' }
  }
  return {
    severity: state.canaryWeight === 100 ? 'good' : 'neutral',
    title: state.canaryWeight === 100 ? 'Canary receives all configured traffic' : `Canary weight is ${state.canaryWeight}%`,
    message: 'Weights configure a proportional split on a supporting Gateway API/controller or service mesh. They are not an exact per-request guarantee, and an ordinary Service selector does not provide weighted splitting.',
  }
}

export function resetDeliveryStrategy(): DeliveryStrategyState {
  return { ...initialDeliveryStrategy }
}
