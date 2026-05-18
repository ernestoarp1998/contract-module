import { useState } from 'react';
import ConfirmDialog from '../common/ConfirmDialog';

export default function ClauseCard({ clause, onEdit, onDelete, deleteLoading }) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="clause-card">
      <div className="clause-header">
        <div className="clause-index">{clause.index}</div>
        <span className="clause-name">{clause.name}</span>
        <div className="clause-actions">
          <button className="btn-icon" title="Editar" onClick={() => onEdit(clause)}>✏️</button>
          <button className="btn-icon" title="Eliminar" onClick={() => setConfirmOpen(true)}>🗑</button>
        </div>
      </div>
      <p className="clause-text">{clause.text}</p>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => { await onDelete(clause.clauseUUID, clause.name); setConfirmOpen(false); }}
        title={`¿Eliminar "${clause.name}"?`}
        message="La cláusula se eliminará permanentemente."
        loading={deleteLoading}
      />
    </div>
  );
}
