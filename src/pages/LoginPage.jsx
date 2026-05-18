import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const [token, setToken]     = useState('');
  const [clientId, setClient] = useState('');
  const [show, setShow]       = useState(false);
  const { login, updateClientId } = useAuth();
  const { success, error }    = useToast();
  const navigate              = useNavigate();

  const handleLogin = () => {
    if (!token.trim()) { error('Token requerido', 'Ingresa tu Bearer JWT para continuar.'); return; }
    login(token.trim());
    if (clientId.trim()) updateClientId(clientId.trim());
    success('Conectado', 'Sesión iniciada correctamente.');
    navigate('/dashboard');
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-bg-orb orb1" />
        <div className="login-bg-orb orb2" />
        <div className="login-bg-orb orb3" />
      </div>

      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">📋</div>
          <div>
            <h2>Contract Core</h2>
            <p style={{ margin: 0 }}>NovaBank · Gestión de Contratos</p>
          </div>
        </div>

        <h1 className="login-title" style={{ fontSize: '1.5rem' }}>Acceder al Panel</h1>
        <p className="login-desc">Ingresa tu Bearer JWT para autenticarte con la API de contratos.</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">Bearer JWT Token</label>
            <div className="token-input-wrap">
              <input
                id="token-input"
                className="form-input"
                type={show ? 'text' : 'password'}
                placeholder="eyJhbGciOiJSUzI1NiJ9..."
                value={token}
                onChange={(e) => setToken(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
              <button className="token-toggle" onClick={() => setShow(s => !s)} type="button">
                {show ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Client ID (opcional)</label>
            <input
              id="client-id-input"
              className="form-input"
              placeholder="UUID del cliente por defecto"
              value={clientId}
              onChange={(e) => setClient(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <button id="login-btn" className="btn btn-primary btn-lg" onClick={handleLogin} style={{ width: '100%', justifyContent: 'center' }}>
            🔐 Ingresar al Panel
          </button>
        </div>

        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-disabled)' }}>
          El token se almacena localmente en tu navegador.
        </p>
      </div>
    </div>
  );
}
