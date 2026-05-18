import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/dashboard',  icon: '🏠', label: 'Dashboard' },
  { to: '/templates',  icon: '📄', label: 'Templates' },
  { to: '/contracts',  icon: '📑', label: 'Contratos' },
];

export default function Sidebar() {
  const { clientId, updateClientId, logout, token } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">📋</div>
        <div>
          <div className="sidebar-logo-text">Contract Core</div>
          <div className="sidebar-logo-sub">NovaBank</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <span className="nav-section-label">Navegación</span>
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{icon}</span>
            <span className="nav-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="client-id-widget" style={{ marginBottom: '0.75rem' }}>
          <label className="client-id-label">Client ID</label>
          <input
            className="client-id-input"
            placeholder="UUID del cliente..."
            value={clientId}
            onChange={(e) => updateClientId(e.target.value)}
          />
        </div>
        <button className="btn btn-ghost btn-sm" onClick={handleLogout} style={{ width: '100%', justifyContent: 'center' }}>
          🚪 Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
