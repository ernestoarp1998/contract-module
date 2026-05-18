import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Badge from '../common/Badge';
import ConfirmDialog from '../common/ConfirmDialog';

export default function ContractCard({ contract, onDelete, deleteLoading }) {
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const clauseCount = contract.clauses?.length || 0;
  const attrCount   = contract.attributes?.length || 0;

  return (
    <div className="contract-card">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 40, height: 40, borderRadius: '10px',
            background: 'linear-gradient(135deg, rgba(59,130,246,0.3), rgba(29,78,216,0.2))',
            border: '1px solid rgba(59,130,246,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0
          }}>📑</div>
          <div>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>#{contract.contractNumber}</h4>
            <span className="card-chip"><span className="chip-icon">🏢</span>{contract.clientId}</span>
          </div>
        </div>
        <Badge label={contract.state || 'N/A'} />
      </div>

      {contract.supplierCustomerId && (
        <div style={{ marginBottom: '0.5rem' }}>
          <span className="card-chip"><span className="chip-icon">🤝</span>Proveedor: {contract.supplierCustomerId}</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
        <span className="card-chip">📜 {clauseCount} cláusula{clauseCount !== 1 ? 's' : ''}</span>
        <span className="card-chip">🏷 {attrCount} atributo{attrCount !== 1 ? 's' : ''}</span>
      </div>

      <div className="uuid-tag" style={{ marginBottom: '1rem' }}>🔑 {contract.contractUUID}</div>

      <div className="cards-actions">
        <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => navigate(`/contracts/${contract.contractUUID}`)}>
          👁 Ver
        </button>
        <button className="btn-icon" title="Eliminar" onClick={() => setConfirmOpen(true)}>🗑</button>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => { await onDelete(contract.contractUUID, contract.contractNumber); setConfirmOpen(false); }}
        title={`¿Eliminar contrato #${contract.contractNumber}?`}
        message="El contrato y sus cláusulas se eliminarán permanentemente."
        loading={deleteLoading}
      />
    </div>
  );
}
