import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../lib/apiClient'
import { useAuth } from '../hooks/useAuth'
import { LoadingSpinner } from '../components/LoadingSpinner'
import type { CommunityDetail } from '../types'

type JoinStatus = 'idle' | 'pending' | 'approved' | 'rejected' | 'error'

export function JoinPage() {
  const { joinLinkId } = useParams<{ joinLinkId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [community, setCommunity] = useState<CommunityDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<JoinStatus>('idle')
  const [hasModOnline, setHasModOnline] = useState(false)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!joinLinkId) return
    let cancelled = false
    api.get<CommunityDetail & { is_member: boolean; has_mod_online: boolean }>(`/communities/join/${joinLinkId}`)
      .then((c) => {
        if (cancelled) return
        if (c.is_member) {
          navigate(`/communities/${c.id}`, { replace: true })
          return
        }
        setCommunity(c)
        setHasModOnline(c.has_mod_online)
      })
      .catch((e: Error) => { if (!cancelled) setError(e.message) })
    return () => { cancelled = true }
  }, [joinLinkId, navigate])

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [])

  if (!community && !error) return <LoadingSpinner />
  if (error) return (
    <div className="page join-page">
      <div className="join-page__card">
        <p className="join-page__error">{error}</p>
        <button className="btn btn--ghost" onClick={() => navigate('/')}>Go Home</button>
      </div>
    </div>
  )
  if (!community) return null

  function startPolling() {
    pollRef.current = setInterval(async () => {
      try {
        const latest = await api.get<CommunityDetail>(`/communities/${community!.id}`)
        const isMember = latest.members.some((m) => m.user_id === user?.id)
        if (isMember) {
          if (pollRef.current) clearInterval(pollRef.current)
          setStatus('approved')
          setTimeout(() => navigate(`/communities/${community!.id}`), 1500)
        }
      } catch {
        // ignore poll errors
      }
    }, 3000)
  }

  async function handleAccept() {
    setStatus('pending')
    try {
      const res = await api.post<{ status: string }>(`/communities/join/${joinLinkId}`)
      if (res.status === 'joined') {
        navigate(`/communities/${community!.id}`)
      } else if (res.status === 'pending') {
        startPolling()
      }
    } catch {
      setStatus('error')
    }
  }

  function handleReject() {
    navigate('/')
  }

  return (
    <div className="page join-page">
      <div className="join-page__card">
        <div className="join-page__community">
          {community.logo_url ? (
            <img src={community.logo_url} alt="" className="join-page__logo" />
          ) : (
            <div className="join-page__logo join-page__logo--fallback">
              {community.name[0]}
            </div>
          )}
          <div className="join-page__info">
            <h1 className="join-page__name">{community.name}</h1>
            {community.description && (
              <p className="join-page__desc">{community.description}</p>
            )}
            <div className="join-page__meta">
              <span>{community.member_count} members</span>
              {community.online_count > 0 && <span className="online-count">{community.online_count} online</span>}
              {hasModOnline && <span className="badge badge--moderator">Moderator online</span>}
            </div>
          </div>
        </div>

        {status === 'idle' && (
          <div className="join-page__actions">
            <button className="btn btn--primary" onClick={handleAccept}>Accept</button>
            <button className="btn btn--ghost" onClick={handleReject}>Reject</button>
          </div>
        )}

        {status === 'pending' && (
          <div className="join-page__status">
            <LoadingSpinner />
            <p>Waiting for a moderator to approve your request...</p>
            <p className="join-page__hint">You can close your browser and come back later.</p>
          </div>
        )}

        {status === 'approved' && (
          <div className="join-page__status join-page__status--approved">
            <p>You&apos;ve been approved! Redirecting...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="join-page__status">
            <p className="join-page__error">Something went wrong. Please try again.</p>
            <button className="btn btn--ghost" onClick={() => setStatus('idle')}>Try Again</button>
          </div>
        )}
      </div>
    </div>
  )
}
