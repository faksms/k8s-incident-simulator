import { describe, expect, it } from 'vitest'
import {
  buildImage, canaryComplete, canaryFeedback, deployImage, initialDeliveryStrategy, initialImageBuild, pushImage, resetDeliveryStrategy, rollbackCanary,
  selectDeliveryStrategy, setCanaryErrors, setCanaryWeight, setImageNonRoot, setImageTag,
  switchBlueGreen,
} from './deliveryModels'

describe('container image delivery simulation', () => {
  it('requires a non-root image and a versioned tag before building, then pushes before deployment', () => {
    expect(buildImage(initialImageBuild)).toEqual(initialImageBuild)
    const prepared = setImageTag(setImageNonRoot(initialImageBuild, true), '1.4.2')
    const built = buildImage(prepared)
    expect(built.stage).toBe('built')
    expect(setImageTag(built, 'latest')).toEqual(built)
    expect(buildImage(pushImage(built))).toEqual(pushImage(built))
    expect(deployImage(built)).toEqual(built)
    const pushed = pushImage(built)
    expect(pushed.stage).toBe('pushed')
    expect(deployImage(pushed).stage).toBe('deployed')
  })
})

describe('blue/green and canary traffic simulation', () => {
  it('switches the Service target while retaining a quick blue rollback', () => {
    const green = switchBlueGreen(initialDeliveryStrategy)
    expect(green.activeColor).toBe('green')
    const restored = switchBlueGreen(green)
    expect(restored.activeColor).toBe('blue')
    expect(restored.visitedGreen).toBe(true)
    expect(green.canaryWeight).toBe(0)
  })

  it('ramps canary traffic only while healthy and supports failure rollback', () => {
    const canary = selectDeliveryStrategy(initialDeliveryStrategy, 'canary')
    const tenPercent = setCanaryWeight(canary, 10)
    const fiftyPercent = setCanaryWeight(tenPercent, 50)
    expect(fiftyPercent.canaryWeight).toBe(50)
    const errors = setCanaryErrors(fiftyPercent, true)
    expect(setCanaryWeight(errors, 100)).toEqual(errors)
    expect(setCanaryWeight(canary, 101)).toEqual(canary)
    expect(setCanaryWeight(fiftyPercent, 25)).toEqual(fiftyPercent)
    expect(canaryFeedback(errors).title).toBe('Elevated error signal: stop and roll back')
    const rolledBack = rollbackCanary(errors)
    expect(rolledBack.canaryWeight).toBe(0)
    expect(rolledBack.rolledBack).toBe(true)
    expect(canaryComplete(rolledBack)).toBe(true)
    expect(selectDeliveryStrategy(rolledBack, 'canary')).toEqual(rolledBack)
    expect(canaryFeedback(rolledBack).title).toBe('Canary rolled back to zero weight')
    expect(canaryFeedback(rolledBack).message).toContain('do not promote until checks are healthy')
    expect(canaryFeedback(setCanaryErrors(canary, true)).title).toBe('Elevated error signal: keep canary out of traffic')

    const healthyAfterRollback = setCanaryErrors(rolledBack, false)
    expect(setCanaryWeight(healthyAfterRollback, 0)).toEqual(healthyAfterRollback)
    expect(canaryComplete(healthyAfterRollback)).toBe(true)
    expect(canaryFeedback(healthyAfterRollback).title).toBe('Canary remains at zero weight after rollback')
    expect(canaryFeedback(healthyAfterRollback).message).toContain('Signals are healthy')

    const retry = setCanaryWeight(healthyAfterRollback, 10)
    expect(retry.rolledBack).toBe(false)
    expect(canaryComplete(retry)).toBe(false)
    expect(canaryFeedback(retry).title).toBe('Canary weight is 10%')
    expect(canaryComplete(selectDeliveryStrategy(resetDeliveryStrategy(), 'canary'))).toBe(false)
  })
})
