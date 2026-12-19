import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          PocketLedger
        </Link>
        <nav className="navbar-links" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `navbar-link${isActive ? ' active' : ''}`}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/entries"
            className={({ isActive }) => `navbar-link${isActive ? ' active' : ''}`}
          >
            Entries
          </NavLink>
          <NavLink
            to="/budget"
            className={({ isActive }) => `navbar-link${isActive ? ' active' : ''}`}
          >
            Budget
          </NavLink>
        </nav>
        <div className="navbar-user">
          <span className="muted">{user?.name}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
