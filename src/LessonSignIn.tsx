import AccountPanel from './AccountPanel'
import type { AccountPanelProps } from './AccountPanel'
import './LearningDashboard.css'

export default function LessonSignIn({ account, onBack }: { account: AccountPanelProps; onBack: () => void }) {
  return <main className="dashboard-page">
    <header className="dashboard-header"><button type="button" onClick={onBack}>Back to study path</button></header>
    <div className="dashboard-shell">
      <p className="dashboard-kicker">CKA STUDY PATH</p>
      <h1>Sign in to continue</h1>
      <p className="dashboard-intro">Chapter 1 is open to everyone. Sign in to access chapter 2 and later lessons.</p>
      <AccountPanel {...account}/>
    </div>
  </main>
}
