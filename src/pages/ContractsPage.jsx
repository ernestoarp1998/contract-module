import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useContracts } from '../hooks/useContracts';
import ContractForm from '../components/contracts/ContractForm';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';

const ALL_STATES = ['TODOS', 'DRAFT', 'ACTIVE', 'SIGNED', 'PENDING', 'EXPIRED', 'CANCELLED'];

export default function ContractsPage() {
  const navigate = useNavigate();
  const { clientId } = useAuth();
  const { contracts, loading, fetchByClient, createContract, deleteContract } = useContracts();
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [stateFilter, setFilter] = useState('TODOS');

  useEffect(() => { if (clientId) fetchByClient(clientId); }, [clientId]);

  const handleCreate = async (form) => {
    setSaving(true);
    try { await createContract(form); setFormOpen(false); }
    finally { setSaving(false); }
  };

  const handleDelete = async (uuid, num) => {
    setDeleting(true);
    try { await deleteContract(uuid, num); }
    finally { setDeleting(false); }
  };

  const filtered = contracts
    .filter(c => stateFilter === 'TODOS' || c.state?.toUpperCase() === stateFilter)
    .filter(c => c.contractNumber?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">
          <h1>Contratos del cliente</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <select className="form-select" style={{ width: 150 }} value={stateFilter} onChange={(e) => setFilter(e.target.value)}>
            {ALL_STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button id="new-contract-btn" className="btn btn-primary" onClick={() => setFormOpen(true)}>
            ➕ Nuevo Contrato
          </button>
        </div>
      </div>

      {loading ? (
        <Loader text="Cargando contratos..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="📑"
          title="Sin contratos"
          description={search || stateFilter !== 'TODOS' ? 'Prueba cambiando los filtros.' : 'Crea tu primer contrato.'}
          action={!search && stateFilter === 'TODOS' && <button className="btn btn-primary" onClick={() => setFormOpen(true)}>➕ Crear Contrato</button>}
        />
      ) : (
        <div className="anim-fade-in" style={{ overflowX: 'auto', backgroundColor: 'var(--bg-glass)', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-glass)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Número</th>
                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Proveedor</th>
                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Métricas</th>
                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Estado</th>
                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.contractUUID} style={{ borderBottom: '1px solid var(--border-glass)', transition: 'background-color 0.2s' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.03)'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '1rem', fontWeight: 500 }}>{c.contractNumber}</td>
                  <td style={{ padding: '1rem', fontFamily: 'monospace', fontSize: '0.85rem' }}>{c.supplierCustomerId || '-'}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '0.75rem' }}>
                      <span>📜 {c.clauses?.length || 0} cl.</span>
                      <span>🏷 {c.attributes?.length || 0} at.</span>
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}><Badge label={c.state || 'DRAFT'} /></td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button className="btn btn-ghost" style={{ padding: '0.4rem', color: 'var(--danger-color)', fontSize: '1rem' }} onClick={() => navigate(`/contracts/${c.contractUUID}`)}>
                        👁️
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '0.4rem', color: 'var(--danger-color)', fontSize: '1rem' }} title="Eliminar contrato" onClick={() => handleDelete(c.contractUUID, c.contractNumber)} disabled={deleting}>
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ContractForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleCreate}
        loading={saving}
        defaultClientId={clientId}
      />
    </div>
  );
}
