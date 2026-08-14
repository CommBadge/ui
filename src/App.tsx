import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AppLayout } from './components/layout/AppLayout'
import { LoginPage } from './pages/LoginPage'
import { CommunitiesPage } from './pages/CommunitiesPage'
import { CommunityDetailPage } from './pages/CommunityDetailPage'
import { TicketsPage } from './pages/TicketsPage'
import { TicketDetailPage } from './pages/TicketDetailPage'
import { MockLoginPage } from './pages/MockLoginPage'
import { JoinPage } from './pages/JoinPage'
import { SettingsPage } from './pages/SettingsPage'

const MOCK = import.meta.env.VITE_MOCK === 'true'

function AppRoutes() {
  const location = useLocation()

  return (
    <Routes>
      <Route path="/login" element={MOCK ? <MockLoginPage /> : <LoginPage />} />
      {MOCK && <Route path="/mock-login" element={<MockLoginPage />} />}

      <Route element={<ProtectedRoute />}>
        <Route path="/join/:joinLinkId" element={<JoinPage />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<CommunitiesPage />} />
          <Route path="/communities" element={<CommunitiesPage />} />
          <Route path="/communities/:communityId" element={<CommunityDetailPage key={location.pathname} />} />
          <Route path="/tickets" element={<TicketsPage />} />
          <Route path="/tickets/:ticketId" element={<TicketDetailPage key={location.pathname} />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  )
}
