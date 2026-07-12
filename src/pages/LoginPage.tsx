import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { LoadingSpinner } from '../components/LoadingSpinner'

const API_BASE = import.meta.env.VITE_API_URL ?? ''

export function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) return <LoadingSpinner />
  if (isAuthenticated) return <Navigate to="/" replace />

  return (
    <div className="login-page">
      <div className="login-page__card">
        <h1 className="login-page__title">CommBadge</h1>
        <p className="login-page__subtitle">
          Connecting Twitch communities with Discord
        </p>
        <a href={`${API_BASE}/auth/login`} className="btn btn--twitch">
          <svg className="btn__icon" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
          </svg>
          Login with Twitch
        </a>
      </div>
    </div>
  )
}
