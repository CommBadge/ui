import { Navigate, useNavigate, useLocation } from 'react-router-dom'
import { mockLogin, mockIsLoggedIn } from '../lib/apiClient'
import { useAuth } from '../hooks/useAuth'

export function MockLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { refresh } = useAuth()
  const returnTo = (location.state as { from?: string })?.from ?? '/'

  if (mockIsLoggedIn()) return <Navigate to={returnTo} replace />

  async function handleLogin(isAdmin: boolean) {
    mockLogin(isAdmin)
    await refresh()
    navigate(returnTo)
  }

  return (
    <div className="login-page">
      <div className="login-page__card">
        <h1 className="login-page__title">CommBadge</h1>
        <p className="login-page__subtitle">
          Mock Mode — Pick a role to sign in
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button className="btn btn--primary" onClick={() => handleLogin(false)}>
            Sign in as User
          </button>
          <button className="btn btn--primary" onClick={() => handleLogin(true)}>
            Sign in as Admin
          </button>
        </div>
        <p style={{ marginTop: 24, fontSize: 13, color: 'var(--text)' }}>
          Set <code style={{ fontFamily: 'var(--mono)', fontSize: 12, background: 'var(--code-bg)', padding: '2px 6px', borderRadius: 4 }}>VITE_MOCK=true</code> in your .env to enable mock mode
        </p>
      </div>
    </div>
  )
}
