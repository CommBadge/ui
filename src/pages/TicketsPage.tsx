import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/apiClient'
import type { Ticket, TicketStatus } from '../types'
import { CreateTicketModal } from '../components/CreateTicketModal'

const STATUS_FILTERS: { label: string; value: TicketStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Closed', value: 'closed' },
]

const STATUS_COLORS: Record<TicketStatus, string> = {
  open: 'var(--accent)',
  in_progress: 'var(--warning)',
  resolved: 'var(--success)',
  closed: 'var(--text)',
}

function formatRelative(dateStr: string) {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diffMs = now - then
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

export function TicketsPage() {
  const navigate = useNavigate()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<TicketStatus | 'all'>('all')
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    let cancelled = false
    api.get<Ticket[]>('/tickets').then((data) => {
      if (!cancelled) setTickets(data)
    }).finally(() => {
      if (!cancelled) setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  const filtered = filter === 'all' ? tickets : tickets.filter((t) => t.status === filter)

  function handleCreated(ticket: Ticket) {
    setTickets((prev) => [ticket, ...prev])
    setShowCreate(false)
  }

  if (loading) {
    return (
      <div className="page">
        <div className="loading-spinner"><div className="loading-spinner__circle" /></div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page__title">Support Tickets</h1>
          <p className="page__subtitle">View and manage your support requests</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowCreate(true)}>
          + New Ticket
        </button>
      </div>

      {showCreate && (
        <CreateTicketModal
          onClose={() => setShowCreate(false)}
          onCreated={handleCreated}
        />
      )}

      <div className="ticket-filters">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            className={`ticket-filter-btn${filter === f.value ? ' ticket-filter-btn--active' : ''}`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
            {f.value !== 'all' && (
              <span className="ticket-filter-count">
                {tickets.filter((t) => t.status === f.value).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>{filter === 'all' ? 'No tickets yet.' : `No ${filter.replace('_', ' ')} tickets.`}</p>
        </div>
      ) : (
        <div className="ticket-list">
          {filtered.map((ticket) => (
            <button
              key={ticket.id}
              className="ticket-card"
              onClick={() => navigate(`/tickets/${ticket.id}`)}
            >
              <div className="ticket-card__header">
                <span
                  className="ticket-status-dot"
                  style={{ background: STATUS_COLORS[ticket.status] }}
                />
                <span className="ticket-card__subject">{ticket.subject}</span>
              </div>
              <div className="ticket-card__meta">
                {ticket.community_name && (
                  <span className="ticket-card__community">{ticket.community_name}</span>
                )}
                <span className="ticket-card__time">{formatRelative(ticket.updated_at)}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
