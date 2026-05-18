import { useState, useEffect } from 'react';
import Modal from '../common/Modal';

const EMPTY = { name: '', clientId: '' };

export default function TemplateForm({ isOpen, onClose, onSave, initial, loading, defaultClientId }) {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    setForm(initial
      ? { name: initial.name || '', clientId: initial.clientId || '' }
      : { name: '', clientId: defaultClientId || '' }
    );
  }, [initial, isOpen, defaultClientId]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const isEditing = !!initial?.templateUUID;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? '✏️ Editar Template' : '➕ Nuevo Template'}
      subtitle="Las plantillas sirven como base para generar contratos"
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button
            className="btn btn-purple"
            onClick={() => form.name.trim() && form.clientId.trim() && onSave(form)}
            disabled={loading || !form.name.trim() || !form.clientId.trim()}
          >
            {loading ? <span className="spinner spinner-sm" /> : (isEditing ? 'Guardar' : 'Crear Template')}
          </button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Nombre del Template</label>
        <input className="form-input" placeholder="Ej. Contrato de Servicios Financieros" value={form.name} onChange={set('name')} />
      </div>
      <div className="form-group">
        <label className="form-label">Client ID</label>
        <input className="form-input" placeholder="UUID del cliente" value={form.clientId} onChange={set('clientId')} />
      </div>
    </Modal>
  );
}
