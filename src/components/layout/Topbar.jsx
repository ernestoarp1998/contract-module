import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LABELS = {
  '/dashboard': ['Dashboard'],
  '/templates': ['Templates'],
  '/contracts': ['Contratos'],
};

export default function Topbar() {
  const { pathname } = useLocation();
  const { token }    = useAuth();

  const crumbs = LABELS[pathname] || ['Detalle'];
  const isTemplate = pathname.includes('/templates/');
  const isContract = pathname.includes('/contracts/');

  return (
    <header className="topbar">
      <div className="topbar-breadcrumb">
        <span>Contract Core</span>
        <span className="topbar-sep">/</span>
        {isTemplate && <><span>Templates</span><span className="topbar-sep">/</span></>}
        {isContract  && <><span>Contratos</span><span className="topbar-sep">/</span></>}
        <span className="current">{isTemplate ? 'Detalle' : isContract ? 'Detalle' : crumbs[0]}</span>
      </div>

      <div className="topbar-right">
        <div className="auth-badge">
          <div className={`auth-dot ${token ? 'connected' : 'disconnected'}`} />
          <span>{token ? 'Conectado' : 'Sin token'}</span>
        </div>
      </div>
    </header>
  );
}
