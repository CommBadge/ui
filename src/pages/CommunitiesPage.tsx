import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { api } from '../lib/apiClient'
import type { CommunityDetail } from '../types'

export function CommunitiesPage() {
  const { user, refresh } = useAuth()
  const navigate = useNavigate()
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setCreating(true)
    try {
      const community = await api.post<CommunityDetail>('/communities', { name: name.trim(), description: description.trim() })
      await refresh()
      setShowCreate(false)
      setName('')
      setDescription('')
      navigate(`/communities/${community.id}`)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page__title">Communities</h1>
          <p className="page__subtitle">Browse and manage your communities</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowCreate(true)}>
          + Create Community
        </button>
      </div>

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal__title">Create Community</h2>
            <form onSubmit={handleCreate}>
              <label className="form-field">
                <span className="form-label">Name</span>
                <input
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={50}
                  required
                  autoFocus
                />
              </label>
              <label className="form-field">
                <span className="form-label">Description</span>
                <textarea
                  className="form-input form-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={500}
                  rows={3}
                />
              </label>
              <div className="modal__actions">
                <button type="button" className="btn btn--ghost" onClick={() => setShowCreate(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary" disabled={creating || !name.trim()}>
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {user && user.communities.length > 0 ? (
        <div className="community-grid">
          {user.communities.map((c) => (
            <button
              key={c.id}
              className="community-card"
              onClick={() => navigate(`/communities/${c.id}`)}
            >
              <div className="community-card__header">
                {c.logo_url ? (
                  <img src={c.logo_url} alt="" className="community-card__logo" />
                ) : (
                  <div className="community-card__logo community-card__logo--fallback">
                    {c.name[0]}
                  </div>
                )}
                <div className="community-card__info">
                  <h3 className="community-card__name">{c.name}</h3>
                  <span className={`badge badge--${c.role}`}>{c.role}</span>
                </div>
                {c.online_count > 0 && (
                  <span className="online-count">{c.online_count >= 100 ? '100+' : c.online_count}</span>
                )}
              </div>
              {c.description && (
                <p className="community-card__desc">{c.description}</p>
              )}
            </button>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>You haven&apos;t joined any communities yet.</p>
        </div>
      )}
    </div>
  )
}
