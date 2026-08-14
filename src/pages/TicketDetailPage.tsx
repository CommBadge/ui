import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../lib/apiClient'
import type { Ticket, TicketStatus } from '../types'
import { TicketMessage } from '../components/TicketMessage'
import { TicketMessageForm } from '../components/TicketMessageForm'

const STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
}

const STATUS_COLORS: Record<TicketStatus, string> = {
  open: 'var(--accent)',
  in_progress: 'var(--warning)',
  resolved: 'var(--success)',
  closed: 'var(--text)',
}

function formatFull(dateStr: string) {
  return new Date(dateStr).toLocaleString()
}

export function TicketDetailPage() {
  const { ticketId } = useParams<{ ticketId: string }>()
  const navigate = useNavigate()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (!ticketId) return
    let cancelled = false
    api.get<Ticket>(`/tickets/${ticketId}`).then((data) => {
      if (!cancelled) setTicket(data)
    }).catch((err) => {
      if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load ticket')
    }).finally(() => {
      if (!cancelled) setLoading(false)
    })
    return () => { cancelled = true }
  }, [ticketId])

  function handleMessageSent(updated: Ticket) {
    setTicket(updated)
  }

  async function handleClose() {
    if (!ticket) return
    setClosing(true)
    try {
      const closed = await api.post<Ticket>(`/tickets/${ticket.id}/close`)
      setTicket(closed)
    } catch {
      // ignore
    } finally {
      setClosing(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="loading-spinner"><div className="loading-spinner__circle" /></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page">
        <p className="form-error">{error}</p>
        <button className="btn btn--ghost" onClick={() => navigate('/tickets')}>Back to tickets</button>
      </div>
    )
  }

  if (!ticket) return null

  return (
    <div className="page">
      <button className="back-link" onClick={() => navigate('/tickets')}>
        &larr; Back to tickets
      </button>

      <div className="ticket-detail">
        <div className="ticket-detail__header">
          <div className="ticket-detail__title-row">
            <h1 className="page__title ticket-detail__title">{ticket.subject}</h1>
            {ticket.status !== 'closed' && (
              <button
                className="btn btn--ghost btn--sm"
                onClick={handleClose}
                disabled={closing}
              >
                {closing ? 'Closing...' : 'Close Ticket'}
              </button>
            )}
          </div>
          <div className="ticket-detail__meta">
            <span
              className="ticket-status-dot ticket-status-dot--lg"
              style={{ background: STATUS_COLORS[ticket.status] }}
            />
            <span className="badge badge--status" style={{ color: STATUS_COLORS[ticket.status] }}>
              {STATUS_LABELS[ticket.status]}
            </span>
            {ticket.community_name && (
              <span className="ticket-detail__community">{ticket.community_name}</span>
            )}
            <span className="ticket-detail__date">Created {formatFull(ticket.created_at)}</span>
          </div>
        </div>

        <div className="ticket-messages">
          {ticket.messages?.map((msg) => (
            <TicketMessage key={msg.id} message={msg} />
          ))}
        </div>

        {ticket.status !== 'closed' && ticket.messages && (
          <TicketMessageForm ticket={ticket} onSent={handleMessageSent} />
        )}
      </div>
    </div>
  )
}
