import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import AccountPanel from './AccountPanel'

describe('account panel', () => {
  it('keeps browser-only progress clear when account sync is not configured', () => {
    const markup = renderToStaticMarkup(createElement(AccountPanel, {
      status: 'not-configured',
      configured: false,
      signedIn: false,
      email: null,
      error: null,
      onSignIn: vi.fn(),
      onSignOut: vi.fn(),
      onRetry: vi.fn(),
    }))

    expect(markup).toContain('Sign-in is not available yet')
    expect(markup).toContain('VITE_SUPABASE_URL')
    expect(markup).toMatch(/<button[^>]*disabled[^>]*>.*?Continue with Google/)
    expect(markup).toMatch(/<button[^>]*disabled[^>]*>.*?Continue with GitHub/)
  })

  it('offers both configured OAuth providers to signed-out learners', () => {
    const markup = renderToStaticMarkup(createElement(AccountPanel, {
      status: 'signed-out',
      configured: true,
      signedIn: false,
      email: null,
      error: null,
      onSignIn: vi.fn(),
      onSignOut: vi.fn(),
      onRetry: vi.fn(),
    }))

    expect(markup).toContain('Continue with Google')
    expect(markup).toContain('Continue with GitHub')
  })

  it('shows sign-out for a signed-in account without an email address', () => {
    const markup = renderToStaticMarkup(createElement(AccountPanel, {
      status: 'synced', configured: true, signedIn: true, email: null, error: null,
      onSignIn: vi.fn(), onSignOut: vi.fn(), onRetry: vi.fn(),
    }))
    expect(markup).toContain('Sign out')
    expect(markup).not.toContain('Continue with Google')
  })
})
