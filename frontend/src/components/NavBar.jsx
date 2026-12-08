import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand">
          <span className="brand-icon">📦</span>
          <span>SwiftParcel</span>
        </Link>

        <div className="nav-links">
          {!token && (
            <Link to="/" className="nav-link">
              Login
            </Link>
          )}

          {token && role !== 'agent' && (
            <>
              <Link to="/book" className="nav-link">
                Book Parcel
              </Link>
              <Link to="/my-parcels" className="nav-link">
                My Parcels
              </Link>
            </>
          )}

          {token && role === 'agent' && (
            <Link to="/agent" className="nav-link">
              Agent Panel
            </Link>
          )}

          {token && (
            <div className="nav-user">
              <span className="user-badge">
                {customer?.name} ({role})
              </span>
              <button type="button" onClick={handleLogout} className="btn-logout">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
