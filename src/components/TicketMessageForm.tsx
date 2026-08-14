import { useState } from 'react'
import { api } from '../lib/apiClient'
import type { Ticket } from '../types'
import { CharacterCounter } from './CharacterCounter'

const BODY_MAX = 2000

interface Props {
  ticket: Ticket
  onSent: (ticket: Ticket) => void
}

export function TicketMessageForm({ ticket, onSent }: Props) {
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return
    setSending(true)
    try {
      const updated = await api.post<Ticket>(`/tickets/${ticket.id}/messages`, { content: content.trim() })
      setContent('')
      onSent(updated)
    } catch {
      // ignore
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="ticket-msg-form" onSubmit={handleSubmit}>
      <textarea
        className="form-input form-textarea"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={BODY_MAX}
        rows={3}
        placeholder="Type your reply..."
        disabled={sending}
      />
      <div className="ticket-msg-form__footer">
        <CharacterCounter current={content.length} max={BODY_MAX} />
        <button
          type="submit"
          className="btn btn--primary btn--sm"
          disabled={sending || !content.trim()}
        >
          {sending ? 'Sending...' : 'Reply'}
        </button>
      </div>
    </form>
  )
}
