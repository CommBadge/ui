import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { api } from '../lib/apiClient'
import type { Ticket } from '../types'
import { CharacterCounter } from './CharacterCounter'

interface Props {
  onClose: () => void
  onCreated: (ticket: Ticket) => void
}

const SUBJECT_MAX = 100
const BODY_MAX = 2000

export function CreateTicketModal({ onClose, onCreated }: Props) {
  const { user } = useAuth()
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [communityId, setCommunityId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!subject.trim() || !body.trim()) return
    setSubmitting(true)
    setError('')
    try {
      const ticket = await api.post<Ticket>('/tickets', {
        subject: subject.trim(),
        body: body.trim(),
        community_id: communityId || undefined,
      })
      onCreated(ticket)
    } catch (err) {
      setSubmitting(false)
      setError(err instanceof Error ? err.message : 'Failed to create ticket')
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--wide" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal__title">New Support Ticket</h2>
        {error && <p className="form-error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <label className="form-field">
            <span className="form-label">Subject</span>
            <input
              className="form-input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={SUBJECT_MAX}
              placeholder="Brief description of the issue"
              required
              autoFocus
            />
          </label>

          {user && user.communities.length > 0 && (
            <label className="form-field">
              <span className="form-label">Related Community (optional)</span>
              <select
                className="form-input"
                value={communityId}
                onChange={(e) => setCommunityId(e.target.value)}
              >
                <option value="">None</option>
                {user.communities.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
          )}

          <label className="form-field">
            <span className="form-label">Description</span>
            <textarea
              className="form-input form-textarea"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={BODY_MAX}
              rows={6}
              placeholder="Provide as much detail as possible..."
              required
            />
            <CharacterCounter current={body.length} max={BODY_MAX} />
          </label>

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting || !subject.trim() || !body.trim()}
            >
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
