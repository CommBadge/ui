import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { api, ApiError } from '../lib/apiClient'
import type { WhoamiResponse } from '../types'

interface AuthState {
  user: WhoamiResponse | null
  isLoading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  refresh: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<WhoamiResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const fetched = useRef(false)

  const fetchUser = useCallback(async () => {
    setIsLoading(true)
    try {
      const whoami = await api.get<WhoamiResponse>('/auth/whoami')
      setUser(whoami)

      try {
        await api.get('/admin/tickets/count')
        setIsAdmin(true)
      } catch (e) {
        if (e instanceof ApiError && e.status === 403) {
          setIsAdmin(false)
        } else {
          setIsAdmin(false)
        }
      }
    } catch {
      setUser(null)
      setIsAdmin(false)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (fetched.current) return
    fetched.current = true
    void fetchUser()
  }, [fetchUser])

  const logout = useCallback(async () => {
    await api.post('/auth/logout')
    setUser(null)
    setIsAdmin(false)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: user !== null,
        isAdmin,
        refresh: fetchUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export { useAuthContext as useAuth }
