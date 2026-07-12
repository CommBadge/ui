import { useAuth } from '../../hooks/useAuth'
import { Avatar } from '../Avatar'

export function Header() {
  const { user, logout } = useAuth()

  return (
    <header className="header">
      <div className="header__spacer" />
      {user && (
        <div className="header__user">
          <Avatar src={user.avatar_url} alt={user.display_name} size={28} />
          <span className="header__name">{user.display_name}</span>
          <button className="btn btn--ghost btn--sm" onClick={logout}>
            Log out
          </button>
        </div>
      )}
    </header>
  )
}
