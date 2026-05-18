import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useContracts } from '../hooks/useContracts';
import ContractCard from '../components/contracts/ContractCard';
import ContractForm from '../components/contracts/ContractForm';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';

const ALL_STATES = ['TODOS', 'DRAFT', 'ACTIVE', 'SIGNED', 'PENDING', 'EXPIRED', 'CANCELLED'];

export default function ContractsPage() {
  const { clientId } = useAuth();
  const { contracts, loading, fetchByClient, createContract, deleteContract } = useContracts();
  const [formOpen, setFormOpen]   = useState(false);
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState(false);
  const [search, setSearch]       = useState('');
  const [stateFilter, setFilter]  = useState('TODOS');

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
          <h1>📑 Contratos</h1>
          <p>Contratos del cliente{clientId ? ` ${clientId}` : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            className="form-input"
            placeholder="🔍 Buscar por número..."
            style={{ width: 210 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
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
        <div className="cards-grid anim-stagger">
          {filtered.map(c => (
            <ContractCard key={c.contractUUID} contract={c} onDelete={handleDelete} deleteLoading={deleting} />
          ))}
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
