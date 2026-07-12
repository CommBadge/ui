import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export function Sidebar() {
  const { isAdmin } = useAuth()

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
