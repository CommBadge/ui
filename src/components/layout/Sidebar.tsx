import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../lib/apiClient'
import type { Ticket } from '../../types'

export function Sidebar() {
  const { isAdmin } = useAuth()
  const [openTicketCount, setOpenTicketCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    api.get<Ticket[]>('/tickets').then((tickets) => {
      if (!cancelled) setOpenTicketCount(tickets.filter((t) => t.status === 'open').length)
    }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <NavLink to="/" className="sidebar__logo">
          CommBadge
        </NavLink>
      </div>

      <nav className="sidebar__nav">
        <NavLink to="/" end className="sidebar__link">
          Communities
        </NavLink>
        <NavLink to="/tickets" className="sidebar__link">
          Tickets
          {openTicketCount > 0 && (
            <span className="sidebar__badge">{openTicketCount}</span>
          )}
        </NavLink>
        <NavLink to="/settings" className="sidebar__link">
          Settings
        </NavLink>

        {isAdmin && (
          <>
            <div className="sidebar__divider" />
            <span className="sidebar__section-label">Admin</span>
            <NavLink to="/admin" end className="sidebar__link">
              Overview
            </NavLink>
            <NavLink to="/admin/communities" className="sidebar__link">
              Communities
            </NavLink>
            <NavLink to="/admin/tickets" className="sidebar__link">
              Tickets
            </NavLink>
            <NavLink to="/admin/users" className="sidebar__link">
              Users
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  )
}
