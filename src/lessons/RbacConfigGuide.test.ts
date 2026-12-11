import { describe, expect, it } from 'vitest'
import { rbacExample } from './RbacConfigGuide'

describe('RBAC grant example', () => {
  const read = { namespace: 'shop', verb: 'get', resource: 'pods', allowDelete: false } as const
  it('limits the grant to the namespace and resource in the RoleBinding', () => {
    expect(rbacExample(read)).toBe(true)
    expect(rbacExample({ ...read, namespace: 'dev' })).toBe(false)
    expect(rbacExample({ ...read, resource: 'secrets' })).toBe(false)
  })
  it('does not grant delete until it is explicitly added', () => {
    expect(rbacExample({ ...read, verb: 'delete' })).toBe(false)
    expect(rbacExample({ ...read, verb: 'delete', allowDelete: true })).toBe(true)
  })
})
