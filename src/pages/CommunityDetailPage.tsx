import { useEffect, useRef, useState } from 'react'
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom'
import { api } from '../lib/apiClient'
import { useAuth } from '../hooks/useAuth'
import { Avatar } from '../components/Avatar'
import { LoadingSpinner } from '../components/LoadingSpinner'
import type { CommunityDetail, CommunityMember } from '../types'

function TwitchLink({ login, display_name }: { login: string; display_name: string }) {
  return (
    <a
      href={`https://twitch.tv/${login}`}
      target="_blank"
      rel="noopener noreferrer"
      className="twitch-link"
    >
      {display_name}
    </a>
  )
}

const MEMBERS_PER_PAGE = 100

export function CommunityDetailPage() {
  const { communityId } = useParams<{ communityId: string }>()
  const navigate = useNavigate()
  const { user, refresh } = useAuth()
  const [community, setCommunity] = useState<CommunityDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const logoInputRef = useRef<HTMLInputElement>(null)

  const [editingDesc, setEditingDesc] = useState(false)
  const [descDraft, setDescDraft] = useState('')
  const [memberPage, setMemberPage] = useState(0)
  const [copiedCode, setCopiedCode] = useState(false)
  const [showDisband, setShowDisband] = useState(false)
  const [disbandInput, setDisbandInput] = useState('')
  const [showTransfer, setShowTransfer] = useState(false)
  const [transferTarget, setTransferTarget] = useState('')
  const [dangerOpen, setDangerOpen] = useState(false)

  useEffect(() => {
    if (!communityId) return
    let cancelled = false
    api.get<CommunityDetail>(`/communities/${communityId}`)
      .then((c) => { if (!cancelled) setCommunity(c) })
      .catch((e: Error) => { if (!cancelled) setError(e.message) })
    return () => { cancelled = true }
  }, [communityId])

  if (!community && !error) return <LoadingSpinner />
  if (error) return <div className="page"><p style={{ color: 'var(--danger)' }}>{error}</p></div>
  if (!community) return null

  const isMember = community.members.some((m) => m.user_id === user?.id)
  if (!isMember) return <Navigate to="/" replace />

  const isOwner = community.owner_id === user?.id
  const isMod = community.moderators.includes(user?.id ?? '') || isOwner

  const roleOrder = { owner: 0, moderator: 1, member: 2 } as const
  const allMembers = [...community.members].sort((a, b) => {
    const roleDiff = roleOrder[a.role] - roleOrder[b.role]
    if (roleDiff !== 0) return roleDiff
    if (a.online !== b.online) return a.online ? -1 : 1
    return a.display_name.localeCompare(b.display_name)
  })
  const totalPages = Math.ceil(allMembers.length / MEMBERS_PER_PAGE)
  const pagedMembers = allMembers.slice(memberPage * MEMBERS_PER_PAGE, (memberPage + 1) * MEMBERS_PER_PAGE)

  async function saveDescription() {
    if (!community) return
    const updated = await api.put<CommunityDetail>(`/communities/${community.id}`, { description: descDraft })
    setCommunity(updated)
    setEditingDesc(false)
  }

  async function toggleAutoJoin() {
    if (!community) return
    const updated = await api.put<CommunityDetail>(`/communities/${community.id}`, { auto_join: !community.auto_join })
    setCommunity(updated)
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!community) return
    const file = e.target.files?.[0]
    if (!file) return
    const updated = await api.upload<CommunityDetail>(`/upload/logo/${community.id}`, file)
    setCommunity(updated)
  }

  async function handleRemoveMember(memberId: string) {
    if (!community) return
    await api.post(`/communities/${community.id}/moderate`, { user_id: memberId, action: 'remove' })
    setCommunity({
      ...community,
      members: community.members.filter((m) => m.user_id !== memberId),
      member_count: community.member_count - 1,
    })
  }

  async function handleAcceptApp(appId: string) {
    if (!community) return
    await api.post(`/communities/${community.id}/applications/${appId}/accept`)
    const app = community.applications.find((a) => a.id === appId)
    setCommunity({
      ...community,
      applications: community.applications.filter((a) => a.id !== appId),
      members: app ? [...community.members, {
        user_id: app.user_id,
        display_name: app.display_name,
        avatar_url: app.avatar_url,
        twitch_login: app.twitch_login,
        role: 'member' as const,
        online: false,
      }] : community.members,
      member_count: community.member_count + 1,
    })
  }

  async function handleDenyApp(appId: string) {
    if (!community) return
    await api.post(`/communities/${community.id}/applications/${appId}/deny`)
    setCommunity({
      ...community,
      applications: community.applications.filter((a) => a.id !== appId),
    })
  }

  async function handlePromoteMember(memberId: string) {
    if (!community) return
    await api.post(`/communities/${community.id}/moderate`, { user_id: memberId, action: 'promote' })
    setCommunity({
      ...community,
      members: community.members.map((m) => m.user_id === memberId ? { ...m, role: 'moderator' as const } : m),
      moderators: [...community.moderators, memberId],
    })
  }

  async function handleDemoteMember(memberId: string) {
    if (!community) return
    await api.post(`/communities/${community.id}/moderate`, { user_id: memberId, action: 'demote' })
    setCommunity({
      ...community,
      members: community.members.map((m) => m.user_id === memberId ? { ...m, role: 'member' as const } : m),
      moderators: community.moderators.filter((id) => id !== memberId),
    })
  }

  async function handleDisband() {
    if (!community) return
    await api.delete(`/communities/${community.id}`)
    await refresh()
    navigate('/')
  }

  async function handleTransfer() {
    if (!community || !transferTarget) return
    await api.post(`/communities/${community.id}/transfer`, { user_id: transferTarget })
    setCommunity({
      ...community,
      owner_id: transferTarget,
      members: community.members.map((m) => {
        if (m.user_id === transferTarget) return { ...m, role: 'owner' as const }
        if (m.user_id === community.owner_id) return { ...m, role: 'member' as const }
        return m
      }),
      moderators: community.moderators.filter((id) => id !== transferTarget),
    })
    setShowTransfer(false)
    setTransferTarget('')
  }

  function renderMemberRow(m: CommunityMember, showModTools: boolean) {
    const canPromote = showModTools && m.role === 'member'
    const canDemote = showModTools && m.role === 'moderator'
    const canRemove = showModTools && m.role !== 'owner'
    return (
      <div key={m.user_id} className="member-row">
        <Avatar src={m.avatar_url} alt={m.display_name} size={28} />
        <TwitchLink login={m.twitch_login} display_name={m.display_name} />
        {m.role !== 'member' && <span className={`badge badge--${m.role}`}>{m.role}</span>}
        {m.online && <span className="status-dot status-dot--online" />}
        {canPromote && (
          <button className="btn btn--ghost btn--sm" onClick={() => handlePromoteMember(m.user_id)}>
            Promote
          </button>
        )}
        {canDemote && (
          <button className="btn btn--ghost btn--sm" onClick={() => handleDemoteMember(m.user_id)}>
            Demote
          </button>
        )}
        {canRemove && (
          <button className="btn btn--ghost btn--sm btn--danger" onClick={() => handleRemoveMember(m.user_id)}>
            Remove
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="page">
      <Link to="/communities" className="back-link">&larr; Communities</Link>

      <div className="community-detail">
        <div className="community-detail__header">
          <div className="community-detail__logo-wrap" onClick={isOwner ? () => logoInputRef.current?.click() : undefined}>
            {community.logo_url ? (
              <img src={community.logo_url} alt="" className="community-detail__logo" />
            ) : (
              <div className="community-detail__logo community-detail__logo--fallback">
                {community.name[0]}
              </div>
            )}
            {isOwner && <span className="logo-upload-hint">Change logo</span>}
            {isOwner && <input ref={logoInputRef} type="file" accept="image/png" className="sr-only" onChange={handleLogoUpload} />}
          </div>
          <div className="community-detail__header-info">
            <h1 className="community-detail__name">{community.name}</h1>
            <div className="community-detail__meta">
              <span className={`badge badge--${community.role}`}>{community.role}</span>
              <span>{community.member_count} members</span>
              {community.online_count > 0 && <span className="online-count">{community.online_count} online</span>}
            </div>
          </div>
          <div className="community-detail__join-code" onClick={() => {
            const url = `${window.location.origin}/join/${community.join_link_id}`
            navigator.clipboard.writeText(url).then(() => {
              setCopiedCode(true)
              setTimeout(() => setCopiedCode(false), 2000)
            })
          }}>
            <span className="join-code__label">{copiedCode ? 'Copied!' : 'Join code'}</span>
            <code className="join-code__value">{community.join_link_id}</code>
          </div>
        </div>

        {/* Description */}
        {editingDesc ? (
          <div className="edit-section">
            <textarea
              className="form-input form-textarea"
              value={descDraft}
              onChange={(e) => setDescDraft(e.target.value)}
              rows={3}
              autoFocus
            />
            <div className="modal__actions">
              <button className="btn btn--ghost btn--sm" onClick={() => setEditingDesc(false)}>Cancel</button>
              <button className="btn btn--primary btn--sm" onClick={saveDescription}>Save</button>
            </div>
          </div>
        ) : (
          <p className="community-detail__desc" onClick={isOwner ? () => { setDescDraft(community.description); setEditingDesc(true) } : undefined}>
            {community.description || (isOwner ? 'Click to add a description...' : 'No description.')}
            {isOwner && <span className="edit-hint"> (click to edit)</span>}
          </p>
        )}

        {/* Owner Settings */}
        {isOwner && (
          <div className="community-detail__section">
            <h2>Settings</h2>
            <div className="setting-row">
              <div>
                <span className="setting-label">Join mode</span>
                <span className="setting-desc">{community.auto_join ? 'Anyone can join instantly' : 'Requires moderator approval'}</span>
              </div>
              <button className={`toggle ${community.auto_join ? 'toggle--on' : ''}`} onClick={toggleAutoJoin}>
                <span className="toggle__knob" />
              </button>
            </div>

            <div className="danger-zone">
              <button className="danger-zone__toggle" onClick={() => setDangerOpen(!dangerOpen)}>
                <h3>Danger Zone</h3>
                <span className={`chevron ${dangerOpen ? 'chevron--open' : ''}`}>&#9662;</span>
              </button>
              {dangerOpen && (<>
              <div className="setting-row">
                <div>
                  <span className="setting-label">Transfer ownership</span>
                  <span className="setting-desc">Give another member full control of this community</span>
                </div>
                <button className="btn btn--ghost btn--sm" onClick={() => setShowTransfer(!showTransfer)}>
                  {showTransfer ? 'Cancel' : 'Transfer'}
                </button>
              </div>
              {showTransfer && (
                <div className="danger-zone__inline-row">
                  <select className="form-input" value={transferTarget} onChange={(e) => setTransferTarget(e.target.value)}>
                    <option value="">Select a member...</option>
                    {community.members.filter((m) => m.user_id !== user?.id).map((m) => (
                      <option key={m.user_id} value={m.user_id}>{m.display_name}</option>
                    ))}
                  </select>
                  <button className="btn btn--ghost btn--sm btn--danger" disabled={!transferTarget} onClick={handleTransfer}>
                    Confirm Transfer
                  </button>
                </div>
              )}

              <div className="setting-row">
                <div>
                  <span className="setting-label">Disband community</span>
                  <span className="setting-desc">Permanently delete this community and remove all members</span>
                </div>
                <button className="btn btn--ghost btn--sm btn--danger" onClick={() => setShowDisband(!showDisband)}>
                  {showDisband ? 'Cancel' : 'Disband'}
                </button>
              </div>
              {showDisband && (
                <div className="danger-zone__inline">
                  <p className="danger-zone__warning">Type <strong>{community.name}</strong> to confirm.</p>
                  <div className="danger-zone__confirm">
                    <input
                      className="form-input"
                      value={disbandInput}
                      onChange={(e) => setDisbandInput(e.target.value)}
                      placeholder={community.name}
                      autoFocus
                    />
                    <button
                      className={`btn btn--danger btn--sm${disbandInput === community.name ? ' btn--confirmed' : ''}`}
                      disabled={disbandInput !== community.name}
                      onClick={handleDisband}
                    >
                      Disband
                    </button>
                  </div>
                </div>
              )}
              </>)}
            </div>
          </div>
        )}

        {/* Applications (owner/mod, when manual approval) */}
        {isMod && !community.auto_join && community.applications.length > 0 && (
          <div className="community-detail__section">
            <h2>Applications ({community.applications.length})</h2>
            <div className="application-list">
              {community.applications.map((app) => (
                <div key={app.id} className="application-card">
                  <div className="application-card__header">
                    <Avatar src={app.avatar_url} alt={app.display_name} size={32} />
                    <TwitchLink login={app.twitch_login} display_name={app.display_name} />
                    <span className="application-card__date">{new Date(app.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="application-card__message">{app.message}</p>
                  <div className="application-card__actions">
                    <button className="btn btn--primary btn--sm" onClick={() => handleAcceptApp(app.id)}>Accept</button>
                    <button className="btn btn--ghost btn--sm btn--danger" onClick={() => handleDenyApp(app.id)}>Deny</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Members */}
        {allMembers.length > 0 && (
          <div className="community-detail__section">
            <h2>Members ({allMembers.length})</h2>
            <div className="member-list">
              {pagedMembers.map((m) => renderMemberRow(m, isMod))}
            </div>
            {totalPages > 1 && (
              <div className="pagination">
                <button className="btn btn--ghost btn--sm" disabled={memberPage === 0} onClick={() => setMemberPage((p) => p - 1)}>Prev</button>
                <span className="pagination__info">{memberPage + 1} / {totalPages}</span>
                <button className="btn btn--ghost btn--sm" disabled={memberPage >= totalPages - 1} onClick={() => setMemberPage((p) => p + 1)}>Next</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
