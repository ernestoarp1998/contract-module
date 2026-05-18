import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import AttributeEditor, { STATES } from './AttributeEditor';
import { templateService } from '../../api/templateService';

const EMPTY = { contractNumber: '', clientId: '', supplierCustomerId: '', clauses: [], attributes: [] };

export default function ContractForm({ isOpen, onClose, onSave, initial, loading, defaultClientId }) {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (initial) {
      setForm({
        contractNumber: initial.contractNumber || '',
        clientId: initial.clientId || '',
        supplierCustomerId: initial.supplierCustomerId || '',
        //state: initial.state || 'DRAFT',
        clauses: initial.clauses || [],
        attributes: initial.attributes || [],
      });
    } else {
      setForm({ ...EMPTY, clientId: defaultClientId || '' });
    }
  }, [initial, isOpen, defaultClientId]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const isEditing = !!initial?.contractUUID;
  const canSave = form.contractNumber.trim() && form.clientId.trim();

  const [templates, setTemplates] = useState([]);
  const [selectedTemplateUuid, setSelectedTemplateUuid] = useState('');
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  useEffect(() => {
    if (!isEditing && form.clientId && form.clientId.trim().length > 2) {
      setLoadingTemplates(true);
      // Timeout to debounce a bit
      const t = setTimeout(() => {
        templateService.getByClient(form.clientId.trim())
          .then(data => setTemplates(data))
          .catch(() => setTemplates([]))
          .finally(() => setLoadingTemplates(false));
      }, 500);
      return () => clearTimeout(t);
    } else {
      setTemplates([]);
    }
  }, [form.clientId, isEditing]);

  const handleTemplateChange = async (e) => {
    const uuid = e.target.value;
    setSelectedTemplateUuid(uuid);
    if (!uuid) return;
    
    try {
      const template = await templateService.getById(uuid);
      if (template) {
        const newClauses = (template.clauses || []).map(c => ({
          name: c.name,
          text: c.text,
          index: c.index
        }));
        setForm(f => ({
          ...f,
          clauses: newClauses
        }));
      }
    } catch (err) {
      console.error('Error cargando plantilla', err);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? '✏️ Editar Contrato' : '➕ Nuevo Contrato'}
      subtitle="Completa los datos del contrato"
      size="lg"
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={() => canSave && onSave(form)} disabled={loading || !canSave}>
            {loading ? <span className="spinner spinner-sm" /> : (isEditing ? 'Guardar' : 'Crear Contrato')}
          </button>
        </>
      }
    >
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Número de Contrato</label>
          <input className="form-input" placeholder="Ej. CONT-2024-001" value={form.contractNumber} onChange={set('contractNumber')} />
        </div>

      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Client ID</label>
          <input className="form-input" placeholder="UUID del cliente" value={form.clientId} onChange={set('clientId')} />
        </div>
        <div className="form-group">
          <label className="form-label">Supplier Customer ID</label>
          <input className="form-input" placeholder="UUID del proveedor (opcional)" value={form.supplierCustomerId} onChange={set('supplierCustomerId')} />
        </div>
      </div>

      {!isEditing && (
        <div className="form-group" style={{ marginTop: '0.5rem', padding: '1rem', backgroundColor: 'var(--bg-glass)', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
          <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Cargar desde Plantilla (Opcional)</span>
            {loadingTemplates && <span className="spinner spinner-xs" />}
          </label>
          <select 
            className="form-input" 
            style={{ padding: '0.5rem', fontSize: '0.9rem' }}
            value={selectedTemplateUuid} 
            onChange={handleTemplateChange}
            disabled={templates.length === 0}
          >
            <option value="">
              {templates.length === 0 
                ? (form.clientId ? 'No hay plantillas para este cliente' : 'Ingresa un Client ID para ver plantillas') 
                : 'Selecciona una plantilla para heredar sus cláusulas'}
            </option>
            {templates.map(t => (
              <option key={t.templateUUID} value={t.templateUUID}>{t.name}</option>
            ))}
          </select>
          {selectedTemplateUuid && (
            <p style={{ fontSize: '0.8rem', color: 'var(--success-color)', marginTop: '0.5rem', marginBottom: 0 }}>
              ✓ Se han copiado las cláusulas de esta plantilla al contrato.
            </p>
          )}
        </div>
      )}

      <div className="form-group">
        <label className="form-label">Atributos Personalizados</label>
        <AttributeEditor
          attributes={form.attributes}
          onChange={(attrs) => setForm(f => ({ ...f, attributes: attrs }))}
        />
      </div>
    </Modal>
  );
}
