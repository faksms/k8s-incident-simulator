import AccountPanel from './AccountPanel'
import type { AccountPanelProps } from './AccountPanel'
import './LearningDashboard.css'

export default function SignInPage({ account, locked, onBack, onContinue }: { account: AccountPanelProps; locked: boolean; onBack: () => void; onContinue: () => void }) {
  return <main className="dashboard-page signin-page">
    <header className="dashboard-header"><button type="button" onClick={onBack}>Back to start</button></header>
    <div className="dashboard-shell signin-shell">
      <p className="dashboard-kicker">SRE NIGHT SHIFT</p>
      <h1>{account.signedIn ? 'You are signed in' : 'Sign in'}</h1>
      <p className="dashboard-intro">{locked ? 'CKA chapters 2 onward are for signed-in learners. Chapter 1 stays open to everyone.' : 'Sign in with Google or GitHub to unlock CKA chapters 2 onward and sync your progress.'}</p>
      <AccountPanel {...account}/>
      {account.signedIn && <button type="button" className="primary-button" onClick={onContinue}>Continue learning</button>}
    </div>
  </main>
}
