import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmDialog from '../common/ConfirmDialog';

export default function TemplateCard({ template, onDelete, deleteLoading }) {
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const clauseCount = template.clauses?.length || 0;

  return (
    <div className="template-card">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 40, height: 40, borderRadius: '10px',
            background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(109,40,217,0.2))',
            border: '1px solid rgba(139,92,246,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0
          }}>📄</div>
          <div>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '0.2rem', color: 'var(--text-primary)' }}>{template.name}</h4>
            <span className="card-chip">
              <span className="chip-icon">🏢</span>{template.clientId}
            </span>
          </div>
        </div>
        <span className="badge badge-purple">{clauseCount} cláusula{clauseCount !== 1 ? 's' : ''}</span>
      </div>

      <div className="uuid-tag" style={{ marginBottom: '1rem' }}>
        🔑 {template.templateUUID}
      </div>

      <div className="cards-actions">
        <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => navigate(`/templates/${template.templateUUID}`)}>
          👁 Ver
        </button>
        <button className="btn-icon" title="Eliminar" onClick={() => setConfirmOpen(true)}>🗑</button>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => { await onDelete(template.templateUUID, template.name); setConfirmOpen(false); }}
        title={`¿Eliminar "${template.name}"?`}
        message="El template y sus cláusulas se eliminarán permanentemente."
        loading={deleteLoading}
      />
    </div>
  );
}
