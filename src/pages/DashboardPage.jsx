import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTemplates } from '../hooks/useTemplates';
import { useContracts } from '../hooks/useContracts';
import Loader from '../components/common/Loader';

function StatCard({ icon, value, label, color = 'blue' }) {
  return (
    <div className={`stat-card ${color} anim-fade-in-up`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function DashboardPage() {
  const { clientId } = useAuth();
  const { templates, loading: tLoad, fetchByClient: fetchT } = useTemplates();
  const { contracts, loading: cLoad, fetchByClient: fetchC } = useContracts();

  useEffect(() => {
    if (clientId) { fetchT(clientId); fetchC(clientId); }
  }, [clientId, fetchT, fetchC]);

  const byState = (s) => contracts.filter(c => c.state?.toUpperCase() === s).length;

  if (tLoad || cLoad) return <Loader text="Cargando datos del cliente..." />;

  return (
    <div className="page-container anim-fade-in">
      <div className="page-header">
        <div className="page-title">
          <h1>🏠 Dashboard</h1>
          <p>{clientId ? `Datos del cliente: ${clientId}` : 'Configura tu Client ID en la barra lateral'}</p>
        </div>
      </div>

      {!clientId && (
        <div className="card" style={{ marginBottom: '2rem', borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.05)' }}>
          <p style={{ margin: 0, fontSize: '0.875rem' }}>
            ⚠️ <strong style={{ color: 'var(--accent-amber)' }}>Sin Client ID</strong> — Ingresa tu Client ID en la barra lateral izquierda para cargar los datos.
          </p>
        </div>
      )}

      <div className="stat-grid">
        <StatCard icon="📄" value={templates.length} label="Templates Totales" color="purple" />
        <StatCard icon="📑" value={contracts.length} label="Contratos Totales" color="blue" />
        <StatCard icon="✅" value={byState('ACTIVE')} label="Contratos Activos" color="green" />
        <StatCard icon="⏳" value={byState('DRAFT') + byState('PENDING')} label="En Borrador/Pendiente" color="amber" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <div className="section-title" style={{ marginBottom: '1rem' }}>
            <h3>📄 Últimos Templates</h3>
            <span className="count-chip">{templates.length}</span>
          </div>
          {templates.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Sin templates disponibles.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {templates.slice(0, 5).map(t => (
                <div key={t.templateUUID} className="list-item">
                  <span style={{ fontSize: '1rem' }}>📄</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.clauses?.length || 0} cláusulas</div>
                  </div>
                  <span className="badge badge-purple">{t.clauses?.length || 0}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-title" style={{ marginBottom: '1rem' }}>
            <h3>📑 Últimos Contratos</h3>
            <span className="count-chip">{contracts.length}</span>
          </div>
          {contracts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Sin contratos disponibles.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {contracts.slice(0, 5).map(c => (
                <div key={c.contractUUID} className="list-item">
                  <span style={{ fontSize: '1rem' }}>📑</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>#{c.contractNumber}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.clauses?.length || 0} cláusulas</div>
                  </div>
                  <span className={`badge badge-${c.state === 'ACTIVE' ? 'green' : c.state === 'DRAFT' ? 'amber' : 'gray'}`}>{c.state}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
