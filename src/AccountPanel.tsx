import { Cloud, LogOut, RefreshCw } from 'lucide-react'
import { oauthProviders } from './supabaseClient'
import type { OAuthProvider } from './supabaseClient'

export type AccountStatus = 'not-configured' | 'checking' | 'signed-out' | 'signing-in' | 'loading-profile' | 'synced' | 'saving' | 'error'

export type AccountPanelProps = {
  status: AccountStatus
  configured: boolean
  signedIn: boolean
  email: string | null
  error: string | null
  onSignIn: (provider: OAuthProvider) => void
  onSignOut: () => void
  onRetry: () => void
}

export default function AccountPanel({ status, configured, signedIn, email, error, onSignIn, onSignOut, onRetry }: AccountPanelProps) {
  const busy = status === 'checking' || status === 'signing-in' || status === 'loading-profile' || status === 'saving'
  return <section className="account-panel" aria-labelledby="account-title">
    <div className="account-panel-copy">
      <p className="dashboard-kicker">YOUR ACCOUNT</p>
      <h2 id="account-title">Keep your progress with you</h2>
      {status === 'not-configured' && <p role="alert"><strong>Sign-in is not available yet.</strong> The site owner has not connected Google and GitHub sign-in, so no sign-in buttons can be shown and CKA chapters 2 onward stay locked. Your progress is saved in this browser.</p>}
      {status === 'checking' && <p role="status">Checking your sign-in…</p>}
      {status === 'signed-out' && <p>Sign in to unlock CKA chapters 2 onward and sync your progress.</p>}
      {status === 'signing-in' && <p role="status">Opening secure sign-in…</p>}
      {status === 'loading-profile' && <p role="status">Loading your saved progress…</p>}
      {status === 'saving' && <p role="status">Saving progress to your account…</p>}
      {status === 'synced' && <p role="status">Your progress is saved to this browser and your account.</p>}
      {status === 'error' && !signedIn && <p>Your progress is still available in this browser.</p>}
      {email && <p className="account-email">Signed in as <strong>{email}</strong></p>}
      {signedIn && !email && <p className="account-email">Signed in</p>}
      {error && <p className="account-error" role="alert">{error}</p>}
      {status === 'not-configured' && <p className="account-setup-hint">Site owner: set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (in <code>.env.local</code> locally, or as GitHub Actions variables), then rebuild. See the README section “Account sign-in and progress sync”.</p>}
    </div>
    <div className="account-panel-actions">
      {!signedIn && <div className="account-provider-buttons">
        {oauthProviders.map(provider => <button key={provider.id} type="button" disabled={busy || !configured} aria-busy={busy} title={configured ? undefined : 'Sign-in is not connected yet'} onClick={() => onSignIn(provider.id)}>
          <Cloud size={16}/> Continue with {provider.label}
        </button>)}
      </div>}
      {signedIn && <div className="account-auth-actions">
        {(status === 'error' || status === 'loading-profile') && <button type="button" disabled={busy} onClick={onRetry}><RefreshCw size={15}/> Try sync again</button>}
        <button type="button" disabled={busy} onClick={onSignOut}><LogOut size={15}/> Sign out</button>
      </div>}
    </div>
  </section>
}
