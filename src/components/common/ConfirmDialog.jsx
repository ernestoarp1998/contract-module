import Modal from './Modal';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, loading }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancelar</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <span className="spinner spinner-sm" /> : '🗑 Eliminar'}
          </button>
        </>
      }
    >
      <div className="confirm-icon-wrap">
        <div className="confirm-icon">🗑</div>
        <div>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>{title || '¿Eliminar elemento?'}</h3>
          <p style={{ margin: 0, fontSize: '0.875rem' }}>{message || 'Esta acción no se puede deshacer.'}</p>
        </div>
      </div>
    </Modal>
  );
}
